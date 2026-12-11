import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ModalState } from '../../modules/modals/context/ModalContext';
import { chunk } from 'lodash';
import CheckboxControl from '../elements/forms/controls/CheckboxControl';
import useTranslate from '../../hooks/useTranslate';
import classNames from 'classnames';
import ToggleControl from '../elements/forms/controls/ToggleControl';

export type ExportFieldProp = {
    key?: string;
    name?: string;
    value: string;
    icon: string;
    selected?: boolean;
    label: string;
    is_record_field?: boolean;
};

export type ExportFieldGroupProp = {
    key: string;
    name: string;
    fields: Array<ExportFieldProp>;
};

export type ExportSectionProp = {
    type: 'radio' | 'checkbox';
    key: string;
    valueKey?: string;
    title: string;
    value?: string;
    fields: Array<ExportFieldProp>;
    fieldsPerRow?: number;
    collapsable?: boolean;
    selectAll?: boolean;
    collapsed?: boolean;
};

type ExportSectionPropLocal = ExportSectionProp & {
    fieldsView: Array<Array<{ key: string; name: string; selected: boolean }>>;
    value?: string;
    collapsed: boolean;
    selected: Array<ExportFieldProp>;
};

export default function ModalExportDataSelect({
    modal,
    title,
    className,
    description,
    sections,
    required = true,
    onSuccess,
    onCancel,
}: {
    modal: ModalState;
    title?: string;
    className?: string;
    sections: Array<ExportSectionProp>;
    required?: boolean;
    description?: string | Array<string>;
    onSuccess: (values: object) => void;
    onCancel?: () => void;
}) {
    const translate = useTranslate();
    const [sectionsList] = useState(sections);
    const [localSections, setLocalSections] = React.useState<Array<ExportSectionPropLocal>>(null);

    const isValid = useMemo(() => {
        const checkboxSections = localSections?.filter(
            (section: ExportSectionPropLocal) => section.type === 'checkbox',
        );

        const checkboxSectionsChecked = checkboxSections?.filter(
            (section: ExportSectionPropLocal) => section.selected.length > 0,
        );

        return !required || !checkboxSections?.length || checkboxSectionsChecked?.length;
    }, [localSections, required]);

    const updateSelectedFields = useCallback((section: ExportSectionPropLocal) => {
        section.selected = section.fields.filter((field: ExportFieldProp) => field.selected);
        section.selectAll = section.selected.length === section.fields.length;

        return section;
    }, []);

    const toggleAllFields = useCallback(
        (section: ExportSectionPropLocal, checked: boolean) => {
            section.selectAll = checked;
            section.fieldsView.forEach((row) => row.forEach((field) => (field.selected = section.selectAll)));

            setLocalSections(localSections.map(updateSelectedFields));
        },
        [localSections, updateSelectedFields],
    );

    const collapseSection = useCallback(
        (section: ExportSectionPropLocal) => {
            if (section.collapsable) {
                section.collapsed = !section.collapsed;
            }

            setLocalSections([...localSections]);
        },
        [localSections],
    );

    const closeModal = useCallback(() => {
        modal.close();
        onCancel?.();
    }, [modal, onCancel]);

    const onSubmit = useCallback(() => {
        const values = localSections.reduce((values, section) => {
            if (section.type === 'radio') {
                return { ...values, [section.key]: section.value == 'null' ? null : section.value };
            }

            if (section.type === 'checkbox') {
                const valueKey = section.valueKey || section.key;

                return {
                    ...values,
                    [valueKey]: [
                        ...(values[valueKey] || []),
                        ...section.fields.filter((field) => field.selected).map((field) => field.key),
                    ],
                };
            }

            return values;
        }, {});

        onSuccess(values);
        modal.close();
    }, [localSections, modal, onSuccess]);

    useEffect(() => {
        const localSections = sectionsList.map((section) => {
            const { type, fields, fieldsPerRow } = section;

            if (type == 'checkbox') {
                const fieldsList = fields.map((field) => {
                    const value = field.value == null ? 'null' : field.value;
                    const selectAll = !!section.selectAll;

                    return { ...field, ...{ selected: selectAll || field?.selected, value: value } };
                });

                return { ...section, fieldsView: chunk(fieldsList, fieldsPerRow), fields: fieldsList };
            }

            return section;
        });

        setLocalSections(localSections.map(updateSelectedFields));
    }, [sectionsList, updateSelectedFields]);

    return (
        <div
            className={classNames('modal', 'modal-md', 'modal-animated', modal.loading && 'modal-loading', className)}
            data-dusk="modalExport">
            <div className="modal-backdrop" onClick={closeModal} />
            <form
                className="modal-window form"
                onSubmit={(e) => {
                    e.preventDefault();
                    onSubmit();
                }}>
                <div className="modal-close mdi mdi-close" onClick={closeModal} />
                <div className="modal-header">{title ? title : translate('modals.modal_export_data.title')}</div>

                <div className="modal-body">
                    <div className="modal-section">
                        <div className="block block-export-options">
                            {description && <div className="modal-heading">{description}</div>}
                            {localSections?.map((section, indexSection) => (
                                <div
                                    key={indexSection}
                                    className={classNames(
                                        'export-section',
                                        section.collapsable && 'export-section-collapsable',
                                        section.key == 'extra_fields' && 'export-section-extra-fields',
                                    )}>
                                    <div className="export-section-label flex" onClick={() => collapseSection(section)}>
                                        {section.collapsable && (
                                            <em
                                                className={classNames(
                                                    'mdi',
                                                    'export-section-label-icon',
                                                    section.collapsed ? 'mdi-menu-right' : 'mdi-menu-down',
                                                )}
                                            />
                                        )}
                                        <div className="flex flex-grow flex-vertical flex-center">
                                            <div className="form-label">{section.title}</div>
                                        </div>
                                        {section.type === 'checkbox' && (
                                            <div className="flex">
                                                <ToggleControl
                                                    id={`checkbox_${section.key}_check_all`}
                                                    checked={section.selectAll}
                                                    dusk={`toggle_${section.key}`}
                                                    onChange={(_, checked) => toggleAllFields(section, checked)}
                                                />
                                            </div>
                                        )}
                                    </div>
                                    {section.type === 'checkbox' && !section.collapsed && (
                                        <div
                                            className="export-options"
                                            style={
                                                {
                                                    '--export-fields-per-row': section.fieldsPerRow || 1,
                                                } as React.CSSProperties
                                            }>
                                            <table>
                                                <tbody>
                                                    {section.fieldsView?.map((row, index) => (
                                                        <tr key={index}>
                                                            {row?.map((field) => (
                                                                <td key={`${index}_${field.key}`}>
                                                                    <CheckboxControl
                                                                        className={'checkbox-narrow'}
                                                                        checked={field.selected}
                                                                        title={field.name}
                                                                        dusk={`option_${field.key}`}
                                                                        onChange={() => {
                                                                            field.selected = !field.selected;
                                                                            updateSelectedFields(section);
                                                                            setLocalSections([...localSections]);
                                                                        }}
                                                                    />
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                    {section.type === 'radio' && !section.collapsed && (
                                        <div className="export-options">
                                            {section.fields.map((field, index) => (
                                                <label
                                                    key={index}
                                                    className="export-option"
                                                    data-dusk={`toggle_${section.key}_${field.value}`}
                                                    htmlFor={`radio_${indexSection}_${index}`}>
                                                    <input
                                                        type="radio"
                                                        id={`radio_${indexSection}_${index}`}
                                                        checked={section.value == field.value}
                                                        value={field.value}
                                                        onChange={(e) => {
                                                            setLocalSections((sections) =>
                                                                sections.map(function (sec, idx) {
                                                                    return idx === indexSection
                                                                        ? updateSelectedFields({
                                                                              ...sec,
                                                                              value: e.target.value,
                                                                          })
                                                                        : sec;
                                                                }),
                                                            );
                                                        }}
                                                    />
                                                    <div className="export-option-label">
                                                        <div className={`export-option-icon mdi mdi-${field.icon}`} />
                                                        <span>{field.label}</span>
                                                        <div className="export-option-circle" />
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="modal-footer text-center">
                    <button className="button button-default" type="button" onClick={closeModal}>
                        {translate('modals.modal_voucher_create.buttons.cancel')}
                    </button>
                    <button className="button button-primary" disabled={!isValid} data-dusk="submitBtn" type="submit">
                        {translate('modals.modal_export_data.buttons.submit')}
                    </button>
                </div>
            </form>
        </div>
    );
}
