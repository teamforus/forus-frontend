import ApiResponse, { ApiResponseSingle } from '../props/ApiResponses';
import { useState } from 'react';
import ApiRequestService from './ApiRequestService';
import SystemNotification from '../props/models/SystemNotification';
import NotificationTemplate from '../props/models/NotificationTemplate';
import { QRCodeSVG } from 'qrcode.react';
import variables from './constants/notification_templates/variables.json';
import React from 'react';
import { MarkdownService } from './MarkdownService';
import { renderToString } from 'react-dom/server';
import Implementation from '../props/models/Implementation';
import { ConfigurableTableColumn } from '../components/pages/vouchers/hooks/useConfigurableTable';
import { makeQrCodeContent } from '../helpers/utils';
import DOMPurify from 'dompurify';

export class ImplementationNotificationService<T = SystemNotification> {
    private static readonly previewLabelPattern = /(\[\w+])/g;

    private static readonly variableKeysByLabel = new Map(
        Object.entries(variables).map(([key, label]) => [label, key.slice(1)]),
    );

    /**
     * @param apiRequest
     */
    public constructor(protected apiRequest: ApiRequestService<T> = new ApiRequestService<T>()) {}

    /**
     * Url prefix
     *
     * @param data
     */
    public prefix = '/platform/organizations';

    /**
     * Fetch list
     */
    public list(organizationId: number, id: number, data: object = {}): Promise<ApiResponse<T>> {
        return this.apiRequest.get(`${this.prefix}/${organizationId}/implementations/${id}/system-notifications`, data);
    }

    /**
     * Fetch by id
     */
    public read(
        organizationId: number,
        implementationId: number,
        id: number,
        query?: object,
    ): Promise<ApiResponseSingle<T>> {
        return this.apiRequest.get(
            `${this.prefix}/${organizationId}/implementations/${implementationId}/system-notifications/${id}`,
            query,
        );
    }

    /**
     * Update by id
     */
    public update(organizationId: number, id: number, page_id: number, data: object): Promise<ApiResponseSingle<T>> {
        return this.apiRequest.patch(
            `${this.prefix}/${organizationId}/implementations/${id}/system-notifications/${page_id}`,
            data,
        );
    }

    public notificationHasDisabledChannels(notification: SystemNotification) {
        return (
            [
                notification.channels.includes('database') ? notification.enable_database : true,
                notification.channels.includes('push') ? notification.enable_push : true,
                notification.channels.includes('mail') ? notification.enable_mail : true,
            ].filter((item) => !item).length > 0
        );
    }

    public varsToLabels(template: string, varsMap = null) {
        const vars = varsMap ? varsMap : variables;

        return this.replaceTemplateValues(template, vars, true);
    }

    public labelsToVars(template: string, varsMap = null) {
        const vars = varsMap ? varsMap : variables;

        return this.replaceTemplateValues(template.replace(/\\/g, ''), vars, false);
    }

    public contentToPreview(content: string, variableValues: Record<string, string> = {}): string {
        return content.replace(ImplementationNotificationService.previewLabelPattern, (label) =>
            this.previewVariableText(label, variableValues),
        );
    }

    public mailBodyToPreview(
        content: string,
        implementation: Implementation,
        variableValues?: Record<string, string>,
    ): string {
        const sanitize = (html: string) => {
            return DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true, FORBID_TAGS: ['style'] });
        };

        const fragment = sanitize(content);
        const walker = document.createTreeWalker(fragment, NodeFilter.SHOW_TEXT);
        const textNodes: Text[] = [];

        while (walker.nextNode()) {
            const node = walker.currentNode as Text;

            if (node.data.includes('[')) {
                textNodes.push(node);
            }
        }

        for (const node of textNodes) {
            const labels = node.data.split(ImplementationNotificationService.previewLabelPattern);

            node.replaceWith(
                ...labels.map((label) => {
                    const block = this.mailPreviewBlockHtml(label, implementation);

                    return block === null ? this.previewVariableText(label, variableValues) : sanitize(block);
                }),
            );
        }

        const template = document.createElement('template');
        template.content.appendChild(fragment);
        return template.innerHTML;
    }

    public makeCustomNotification = (title: string, template_html: string, markdownService: MarkdownService) => {
        template_html = this.varsToLabels(template_html);

        return {
            title: title,
            editable: true,
            variables: ['fund_name', 'sponsor_name', 'webshop_button', 'email_logo', 'email_signature'],
            templates_default: [
                {
                    type: 'mail',
                    formal: false,
                    title: '[fonds_naam] - Onderwerp',
                    content: markdownService.toMarkdown(template_html),
                    content_html: template_html,
                },
            ],
        };
    };

    public isMailOnlyVariable(variable: string) {
        const mailOnlyVars = [':qr_token', ':email_logo', ':email_signature'];
        const mailOnlyVarEndings = ['_link', '_link_clarification', '_button'];

        return (
            mailOnlyVars.includes(variable) ||
            mailOnlyVarEndings.filter((ending) => variable.endsWith(ending)).length > 0
        );
    }

    public replaceTemplateValues(template: string, vars: { [key: string]: string }, byKey = true) {
        const varsKeys = Object.keys(vars).sort((a, b) => b.length - a.length);

        const data = varsKeys.reduce((value, key) => {
            return [...value, byKey ? { from: key, to: [vars[key]] } : { from: [vars[key]], to: key }];
        }, []);

        return data.reduce((template, value) => template.replaceAll(value.from, value.to), template);
    }

    private previewVariableText(label: string, values?: Record<string, string>): string {
        const key = ImplementationNotificationService.variableKeysByLabel.get(label);
        return key ? (values?.[key] ?? label) : label;
    }

    private mailPreviewBlockHtml(label: string, implementation: Implementation): string | null {
        switch (label) {
            case variables[':webshop_button']:
            case '[webshop_button]':
                return renderToString(
                    <div className="text-center">
                        <span
                            className="mail_btn"
                            style={{
                                backgroundColor: implementation.email_color || implementation.email_color_default,
                            }}>
                            Ga naar webshop
                        </span>
                    </div>,
                );
            case variables[':email_logo']:
                return renderToString(
                    <img
                        src={(implementation.email_logo || implementation.email_logo_default)?.sizes?.large || ''}
                        alt={'email_logo'}
                        style={{ width: '300px', display: 'block', margin: '0 auto' }}
                    />,
                );
            case variables[':qr_token']:
                return renderToString(
                    <QRCodeSVG
                        value={makeQrCodeContent('voucher', '0xbfeb14d52b8f8fb8b95d377a21c2260f33bf2362')}
                        level={'M'}
                        size={300}
                    />,
                );
            case variables[':email_signature']:
            case '[email_signature]':
                return (
                    (implementation.email_signature
                        ? implementation.email_signature_html
                        : implementation.email_signature_default_html) ?? ''
                );
            default:
                return null;
        }
    }

    public templatesToFront(templates: Array<NotificationTemplate>) {
        return templates.map((template) => {
            const title = this.varsToLabels(template.title);
            const content = this.varsToLabels(template.content);
            const content_html = template.content_html ? this.varsToLabels(template.content_html) : null;

            return { ...template, title, content, content_html };
        });
    }

    public getColumns(): Array<ConfigurableTableColumn> {
        const list = ['description', 'required', 'channels', 'status'].filter((item) => item);

        return list.map((key) => ({
            key,
            label: `implementation_notifications.labels.${key}`,
            tooltip: {
                key: key,
                title: `implementation_notifications.labels.${key}`,
                description: `implementation_notifications.tooltips.${key}`,
            },
        }));
    }

    public getIdentitiesColumns(): Array<ConfigurableTableColumn> {
        const list = [
            'id',
            'email',
            'count_vouchers',
            'count_vouchers_active',
            'count_vouchers_active_with_balance',
        ].filter((item) => item);

        return list.map((key) => ({
            key,
            label: `implementation_notification_send.labels.${key}`,
            tooltip: {
                key: key,
                title: `implementation_notification_send.labels.${key}`,
                description: `implementation_notification_send.tooltips.${key}`,
            },
        }));
    }
}

export default function useImplementationNotificationService(): ImplementationNotificationService {
    return useState(new ImplementationNotificationService())[0];
}
