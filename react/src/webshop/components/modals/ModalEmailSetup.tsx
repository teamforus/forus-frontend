import React, { useState } from 'react';
import classNames from 'classnames';
import { ModalState } from '../../../dashboard/modules/modals/context/ModalContext';
import useTranslate from '../../../dashboard/hooks/useTranslate';
import { clickOnKeyEnterOrSpace } from '../../../dashboard/helpers/wcag';
import UIControlText from '../../../dashboard/components/elements/forms/ui-controls/UIControlText';
import TranslateHtml from '../../../dashboard/components/elements/translate-html/TranslateHtml';
import EmailProviderLink from '../../../dashboard/components/pages/auth/elements/EmailProviderLink';
import useAppConfigs from '../../hooks/useAppConfigs';
import useEmailSetup from '../../hooks/useEmailSetup';
import { useStateHref } from '../../modules/state_router/Router';
import { WebshopRoutes } from '../../modules/state_router/RouterBuilder';
import FormGroup from '../elements/forms/FormGroup';

export default function ModalEmailSetup({ modal, pendingEmail }: { modal: ModalState; pendingEmail?: string }) {
    const translate = useTranslate();
    const appConfigs = useAppConfigs();
    const privacyUrl = useStateHref(WebshopRoutes.PRIVACY);
    const termsUrl = useStateHref(WebshopRoutes.TERMS_AND_CONDITIONS);

    const [skipEmail, setSkipEmail] = useState(false);

    const { emailForm, emailSubmitted, disableSubmitBtn, hasPrivacy, hasTerms } = useEmailSetup('home', pendingEmail);

    const consents = [
        { name: 'privacy', enabled: hasPrivacy, link: privacyUrl, label: 'auth.privacy_link.text' },
        { name: 'terms', enabled: hasTerms, link: termsUrl, label: 'auth.terms_link.text' },
    ] as const;

    const title = skipEmail
        ? translate('modal_email_setup.skip_confirmation.title')
        : translate('modal_email_setup.title');

    return (
        <div
            className={classNames('modal', 'modal-email-setup', 'modal-animated', !modal.loading && 'modal-loaded')}
            role="dialog"
            data-dusk="modalEmailSetup"
            aria-modal="true"
            aria-labelledby="emailSetupTitle">
            <div className="modal-backdrop" onClick={modal.close} />

            <div className="modal-window">
                <button
                    type="button"
                    className="modal-close mdi mdi-close"
                    onClick={modal.close}
                    aria-label={translate('modal.buttons.close')}
                />

                <div className="modal-header">
                    <h2 className="modal-header-title" id="emailSetupTitle">
                        {emailSubmitted ? translate('modal_email_setup.email_sent.title') : title}
                    </h2>
                </div>

                <div className="modal-body">
                    {emailSubmitted ? (
                        <div className="modal-section text-center" role="status" data-dusk="emailSetupSent">
                            <div className="modal-section-icon modal-section-icon-success">
                                <em className="mdi mdi-check-circle-outline" aria-hidden="true" />
                            </div>

                            <h3 className="modal-section-title">
                                {translate(`modal_email_setup.email_sent.heading_${appConfigs.communication_type}`)}
                            </h3>

                            <TranslateHtml
                                component={<div className="modal-section-description" />}
                                i18n={`modal_email_setup.email_sent.description_${appConfigs.communication_type}`}
                                values={{ email: emailForm.values.email }}
                            />

                            <div>
                                <EmailProviderLink email={emailForm.values.email} type="text" />
                            </div>
                        </div>
                    ) : skipEmail ? (
                        <div className="modal-section" role="status">
                            <div className="modal-section-icon">
                                <em className="mdi mdi-information-outline" aria-hidden="true" />
                            </div>

                            <div className="modal-section-description">
                                <strong>{translate('modal_email_setup.skip_confirmation.warning')}</strong>{' '}
                                {translate('modal_email_setup.skip_confirmation.description')}
                            </div>
                        </div>
                    ) : (
                        <form id="emailSetupForm" className="modal-section form" onSubmit={emailForm.submit}>
                            <FormGroup
                                label={translate('modal_email_setup.email')}
                                error={emailForm.errors.email}
                                input={(id) => (
                                    <UIControlText
                                        id={id}
                                        type="email"
                                        autoComplete="email"
                                        value={emailForm.values.email}
                                        disabled={emailForm.isLocked}
                                        onChangeValue={(email) => emailForm.update({ email })}
                                    />
                                )}
                            />

                            {consents.map(({ name, enabled, link, label }) =>
                                enabled ? (
                                    <label key={name} className="ui-control ui-control-checkbox ui-control-checkbox-sm">
                                        <input
                                            type="checkbox"
                                            checked={emailForm.values[name]}
                                            onChange={(e) => emailForm.update({ [name]: e.target.checked })}
                                        />

                                        <span className="ui-checkbox-label">
                                            <span
                                                className="ui-checkbox-box"
                                                tabIndex={0}
                                                role="checkbox"
                                                aria-checked={emailForm.values[name]}
                                                aria-labelledby={`email-setup-${name}`}
                                                onKeyDown={clickOnKeyEnterOrSpace}>
                                                <em className="mdi mdi-check" />
                                            </span>

                                            <TranslateHtml
                                                component={<span id={`email-setup-${name}`} />}
                                                i18n={label}
                                                values={{ link_url: link }}
                                            />
                                        </span>
                                    </label>
                                ) : null,
                            )}
                        </form>
                    )}
                </div>

                {emailSubmitted ? (
                    <div className="modal-footer">
                        <button type="button" className="button button-light button-sm" onClick={modal.close}>
                            {translate('modal.buttons.close')}
                        </button>
                    </div>
                ) : (
                    <div className="modal-footer flex-space-between">
                        <button
                            type="button"
                            className="button button-text button-sm button-text-padless button-text-muted"
                            data-dusk={skipEmail ? 'emailSetupBack' : 'emailSetupSkip'}
                            disabled={emailForm.isLocked}
                            onClick={() => setSkipEmail(!skipEmail)}>
                            {skipEmail ? translate('auth.back') : translate('modal_email_setup.skip')}
                        </button>

                        {skipEmail ? (
                            <button
                                type="button"
                                className="button button-primary button-sm"
                                data-dusk="emailSetupContinue"
                                onClick={modal.close}>
                                {translate('modal_email_setup.skip_confirmation.confirm')}
                            </button>
                        ) : (
                            <button
                                type="submit"
                                form="emailSetupForm"
                                className="button button-primary button-sm"
                                disabled={disableSubmitBtn || emailForm.isLocked}>
                                {translate('modal_email_setup.submit')}
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
