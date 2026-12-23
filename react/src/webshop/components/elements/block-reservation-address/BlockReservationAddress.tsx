import React from 'react';
import classNames from 'classnames';
import FormError from '../../../../dashboard/components/elements/forms/errors/FormError';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import type { ResponseErrorData } from '../../../../dashboard/props/ApiResponses';
import useIsMobile from '../../../hooks/useIsMobile';

export type AddressType = {
    postal_code?: string;
    street?: string;
    house_number?: string;
    house_number_addition?: string;
    city?: string;
};

export default function BlockReservationAddress({
    preview,
    editing,
    onEdit,
    values,
    errors,
    onUpdate,
    shared = false,
    optional = false,
}: {
    preview?: AddressType;
    editing: boolean;
    onEdit: () => void;
    values: AddressType;
    errors: ResponseErrorData;
    onUpdate: (patch: AddressType) => void;
    shared?: boolean;
    optional?: boolean;
}) {
    const isMobile = useIsMobile();
    const translate = useTranslate();

    const title = shared
        ? translate('modal_reserve_product.holder_address')
        : translate('modal_reserve_product.my_address');

    const addressTitle = optional ? translate('modal_reserve_product.optional_address_title', { title }) : title;

    const previewText = preview
        ? [preview.city, preview.street, preview.house_number, preview.house_number_addition, preview.postal_code]
              .filter(Boolean)
              .join(', ')
        : '';

    const editButton = (
        <button
            className={classNames('button button-sm', isMobile ? 'button-light button-fill' : 'button-text')}
            type="button"
            onClick={onEdit}
            data-dusk="productReserveAddressPreviewEdit">
            <em className="mdi mdi-pencil-outline icon-start" />
            Wijzigen
        </button>
    );

    return (
        <>
            {preview && (
                <div
                    className={classNames('address-overview', editing && 'address-overview-edit')}
                    data-dusk={'productReserveAddressPreview'}>
                    <div className="address-overview-row">
                        <div className="address-overview-icon">
                            <em className="mdi mdi-map-marker-radius-outline" />
                        </div>
                        <div className="address-overview-details">
                            <div className="address-overview-details-title">
                                {optional && !editing ? addressTitle : 'Adres wijzigen'}
                            </div>

                            <div
                                className="address-overview-details-subtitle"
                                data-dusk={'productReserveAddressPreviewText'}>
                                {previewText}
                            </div>
                        </div>
                        {!isMobile && !editing && <div className="address-overview-actions">{editButton}</div>}
                    </div>

                    {isMobile && !editing && <div className="address-overview-row">{editButton}</div>}
                </div>
            )}

            {editing && (
                <div className="address-form" data-dusk="productReserveAddressForm">
                    <div className="address-form-title">{addressTitle}</div>

                    <div className="row">
                        <div className="col col-xs-12 col-lg-6 form-group">
                            <label className="form-label" htmlFor="reservation_modal_street">
                                {translate('modal_reserve_product.fill_notes.labels.street')}
                            </label>
                            <input
                                className="form-control"
                                id="reservation_modal_street"
                                type="text"
                                value={values.street || ''}
                                onChange={(e) => onUpdate({ street: e.target.value })}
                                data-dusk="productReserveFormStreet"
                                autoComplete={shared ? 'off' : 'address-line1'}
                            />
                            <FormError error={errors.street} />
                        </div>
                        <div className="col col-xs-12 col-lg-6">
                            <div className="row">
                                <div className="col col-xs-6 col-lg-6 form-group">
                                    <label className="form-label" htmlFor="reservation_modal_house_number">
                                        {translate('modal_reserve_product.fill_notes.labels.house_number')}
                                    </label>
                                    <input
                                        className="form-control"
                                        id="reservation_modal_house_number"
                                        type="text"
                                        value={values.house_number || ''}
                                        onChange={(e) => onUpdate({ house_number: e.target.value })}
                                        data-dusk="productReserveFormHouseNumber"
                                        autoComplete={shared ? 'off' : 'address-line2'}
                                    />
                                    <FormError error={errors.house_number} />
                                </div>
                                <div className="col col-xs-6 col-lg-6 form-group">
                                    <label className="form-label" htmlFor="reservation_modal_house_number_addition">
                                        {translate('modal_reserve_product.fill_notes.labels.house_number_addition')}
                                    </label>
                                    <input
                                        className="form-control"
                                        id="reservation_modal_house_number_addition"
                                        type="text"
                                        value={values.house_number_addition || ''}
                                        onChange={(e) => onUpdate({ house_number_addition: e.target.value })}
                                        data-dusk="productReserveFormHouseNumberAddition"
                                        autoComplete={shared ? 'off' : 'address-line3'}
                                    />
                                    <FormError error={errors.house_number_addition} />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col col-xs-12 col-lg-6 form-group">
                            <label className="form-label" htmlFor="reservation_modal_postal_code">
                                {translate('modal_reserve_product.fill_notes.labels.postal_code')}
                            </label>
                            <input
                                className="form-control"
                                id="reservation_modal_postal_code"
                                type="text"
                                value={values.postal_code || ''}
                                onChange={(e) => onUpdate({ postal_code: e.target.value })}
                                data-dusk="productReserveFormPostalCode"
                                autoComplete={shared ? 'off' : 'postal_code'}
                            />
                            <FormError error={errors.postal_code} duskPrefix="postalCodeError" />
                        </div>

                        <div className="col col-xs-12 col-lg-6 form-group">
                            <label className="form-label" htmlFor="reservation_modal_city">
                                {translate('modal_reserve_product.fill_notes.labels.city')}
                            </label>
                            <input
                                className="form-control"
                                id="reservation_modal_city"
                                type="text"
                                value={values.city || ''}
                                onChange={(e) => onUpdate({ city: e.target.value })}
                                data-dusk="productReserveFormCity"
                                autoComplete={shared ? 'off' : 'address-level2'}
                            />
                            <FormError error={errors.city} duskPrefix="cityError" />
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
