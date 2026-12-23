import React, { useId } from 'react';
import DatePickerControl from '../../../../../../dashboard/components/elements/forms/controls/DatePickerControl';
import FormGroupInfo from '../../../../../../dashboard/components/elements/forms/elements/FormGroupInfo';
import FormError from '../../../../../../dashboard/components/elements/forms/errors/FormError';
import UIControlCheckbox from '../../../../../../dashboard/components/elements/forms/ui-controls/UIControlCheckbox';
import SelectControl from '../../../../../../dashboard/components/elements/select-control/SelectControl';
import { dateFormat, dateParse } from '../../../../../../dashboard/helpers/dates';
import useTranslate from '../../../../../../dashboard/hooks/useTranslate';
import type FormBuilder from '../../../../../../dashboard/types/FormBuilder';
import type Product from '../../../../../props/models/Product';
import FileUploader from '../../../../elements/file-uploader/FileUploader';
import type { ReservationDraft } from '../../helpers/reservationFields';

export default function ReservationFields({
    reservation,
    profileLocked,
    form,
    onUploading,
}: {
    reservation: Product['reservation'];
    profileLocked: boolean;
    form: FormBuilder<ReservationDraft>;
    onUploading: (id: number, uploading: boolean) => void;
}) {
    const id = useId();
    const translate = useTranslate();
    const { values: draft, errors } = form;

    const names = [
        ['first_name', translate('modal_reserve_product.fill_notes.labels.first_name'), 'given-name'],
        ['last_name', translate('modal_reserve_product.fill_notes.labels.last_name'), 'family-name'],
    ] as const;

    const changeCustomField = (fieldId: number, value: ReservationDraft['custom_fields'][number]) => {
        form.setValues((current) => ({ ...current, custom_fields: { ...current.custom_fields, [fieldId]: value } }));
    };

    return (
        <div className="row reservation-details-fields">
            {names.map(([name, label, autocomplete]) => (
                <div key={name} className="col col-xs-12 col-lg-6 form-group form-group-margin">
                    <label className="form-label" htmlFor={id + name}>
                        {label}
                    </label>
                    <input
                        className="form-control"
                        id={id + name}
                        data-dusk={name === 'first_name' ? 'productReserveFormFirstName' : 'productReserveFormLastName'}
                        autoComplete={draft.pass_id ? 'off' : autocomplete}
                        disabled={profileLocked}
                        maxLength={20}
                        required={!profileLocked}
                        value={draft[name]}
                        onChange={(event) => form.update({ [name]: event.target.value })}
                    />
                    <FormError error={errors[name]} duskPrefix={`${name}Error`} />
                </div>
            ))}

            {reservation.phone !== 'no' && (
                <div className="col col-xs-12 col-lg-6 form-group form-group-margin">
                    <label className="form-label" htmlFor={id + 'phone'}>
                        {reservation.phone === 'required'
                            ? translate('modal_reserve_product.fill_notes.labels.phone')
                            : translate('modal_reserve_product.fill_notes.labels.phone_optional')}
                    </label>
                    <input
                        className="form-control"
                        type="tel"
                        data-dusk="productReserveFormPhone"
                        id={id + 'phone'}
                        required={reservation.phone === 'required'}
                        value={draft.phone ?? ''}
                        onChange={(event) => form.update({ phone: event.target.value })}
                    />
                    <FormError error={errors.phone} duskPrefix="phoneError" />
                </div>
            )}

            {reservation.birth_date !== 'no' && (
                <div
                    className="col col-xs-12 col-lg-6 form-group form-group-margin"
                    data-dusk="productReserveFormBirthDate">
                    <label className="form-label" htmlFor={id + 'birth_date'}>
                        {reservation.birth_date === 'required'
                            ? translate('modal_reserve_product.fill_notes.labels.birth_date')
                            : translate('modal_reserve_product.fill_notes.labels.birth_date_optional')}
                    </label>

                    {profileLocked ? (
                        <>
                            <input
                                id={id + 'birth_date'}
                                className="form-control"
                                disabled
                                value={
                                    draft.skip_birth_date
                                        ? ''
                                        : (dateFormat(dateParse(draft.birth_date), 'dd-MM-yyyy') ?? '')
                                }
                                placeholder={
                                    draft.skip_birth_date ? translate('modal_reserve_product.not_shared') : undefined
                                }
                            />

                            {reservation.birth_date === 'optional' && draft.birth_date && (
                                <UIControlCheckbox
                                    small
                                    dataDusk="reservationSkipBirthDate"
                                    label={translate('modal_reserve_product.skip_birth_date')}
                                    checked={!!draft.skip_birth_date}
                                    onChangeValue={(skip_birth_date) => form.update({ skip_birth_date })}
                                />
                            )}
                        </>
                    ) : (
                        <DatePickerControl
                            id={id + 'birth_date'}
                            value={dateParse(draft.birth_date)}
                            dateMax={new Date()}
                            onChange={(date: Date) => form.update({ birth_date: dateFormat(date) })}
                        />
                    )}

                    <FormError error={errors.birth_date} duskPrefix="birthDateError" />
                </div>
            )}

            {errors.custom_fields && (
                <div className="col col-xs-12">
                    <FormError error={errors.custom_fields} />
                </div>
            )}

            {reservation.fields
                .filter((field) => field.fillable_by === 'requester')
                .map((field) => {
                    const path = 'custom_fields.' + field.id;
                    const fieldId = id + 'custom-' + field.id;
                    const dusk = `customField${field.id}`;
                    const value = draft.custom_fields[field.id];

                    const fieldErrors = Object.entries(errors)
                        .filter(([key]) => key === path || key.startsWith(path + '.'))
                        .flatMap(([, messages]) => messages);

                    if (field.type === 'file') {
                        return (
                            <div key={field.id} className="col col-xs-12 form-group form-group-margin" data-dusk={dusk}>
                                <div className="flex flex-vertical flex-gap-sm">
                                    <div className="modal-section-description text-left text-strong">{field.label}</div>

                                    {field.description && (
                                        <div className="modal-section-description text-left">{field.description}</div>
                                    )}

                                    <FileUploader
                                        type="product_reservation_custom_field"
                                        template="inline"
                                        files={Array.isArray(value) ? value : []}
                                        cropMedia={false}
                                        allowMultiple
                                        maxFiles={5}
                                        hideDownloadButton
                                        hideInlineTitle
                                        isRequired={field.required}
                                        onFilesChange={({ files, fileItems }) => {
                                            changeCustomField(field.id, files);

                                            onUploading(
                                                field.id,
                                                fileItems.some((item) => item.uploading),
                                            );
                                        }}
                                    />
                                </div>
                                <FormError error={fieldErrors} duskPrefix={`${dusk}Error`} />
                            </div>
                        );
                    }

                    const control =
                        field.type === 'boolean' ? (
                            <SelectControl
                                dusk={dusk}
                                id={fieldId}
                                ariaLabelledby={fieldId + '-label'}
                                propKey="key"
                                value={typeof value === 'string' ? value : null}
                                onChange={(choice: string) => changeCustomField(field.id, choice)}
                                options={[
                                    { key: null, name: translate('form.placeholders.select_option') },
                                    { key: 'Nee', name: translate('form.options.no'), dataDusk: `${dusk}No` },
                                    { key: 'Ja', name: translate('form.options.yes'), dataDusk: `${dusk}Yes` },
                                ]}
                            />
                        ) : (
                            <input
                                id={fieldId}
                                type={field.type}
                                data-dusk={dusk}
                                className="form-control"
                                required={field.required}
                                value={typeof value === 'string' ? value : ''}
                                onChange={(event) => changeCustomField(field.id, event.target.value)}
                            />
                        );

                    return (
                        <div key={field.id} className="col col-xs-12 col-lg-6 form-group form-group-margin">
                            <label className="form-label" id={fieldId + '-label'} htmlFor={fieldId}>
                                {field.label}
                            </label>

                            {field.description ? (
                                <FormGroupInfo info={field.description} duskPrefix={dusk}>
                                    {control}
                                </FormGroupInfo>
                            ) : (
                                control
                            )}
                            <FormError error={fieldErrors} duskPrefix={`${dusk}Error`} />
                        </div>
                    );
                })}
        </div>
    );
}
