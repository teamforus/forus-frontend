import React, { useCallback, useEffect, useState } from 'react';
import FormError from '../../../../dashboard/components/elements/forms/errors/FormError';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import classNames from 'classnames';
import useFormBuilder from '../../../../dashboard/hooks/useFormBuilder';
import { ResponseError } from '../../../../dashboard/props/ApiResponses';
import { useProductReservationService } from '../../../services/ProductReservationService';
import Product from '../../../props/models/Product';
import useIsMobile from '../../../hooks/useIsMobile';
import useAuthIdentity from '../../../hooks/useAuthIdentity';

export type AddressType = {
    postal_code?: string;
    street?: string;
    house_nr?: string;
    house_letter?: string;
    house_nr_addition?: string;
    city?: string;
};

export default function BlockReservationAddress({
    addressProfile,
    address,
    product,
    onAddressSubmit,
    setIsEditingAddress,
    formSubmitAddressRef,
}: {
    addressProfile: AddressType;
    address: AddressType;
    setIsEditingAddress: React.Dispatch<React.SetStateAction<boolean>>;
    product: Product;
    onAddressSubmit: (save: boolean, values: AddressType) => void;
    formSubmitAddressRef?: React.RefObject<() => void>;
}) {
    const [editing, setEditing] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const isMobile = useIsMobile();
    const authIdentity = useAuthIdentity();

    const translate = useTranslate();
    const productReservationService = useProductReservationService();

    const validateAddress = useCallback(
        (values: AddressType) => {
            return productReservationService.validateAddress({
                street: values.street,
                house_nr: values.house_nr,
                house_letter: values.house_letter,
                house_nr_addition: values.house_nr_addition,
                city: values.city,
                postal_code: values.postal_code,
                product_id: product?.id,
            });
        },
        [product?.id, productReservationService],
    );

    const form = useFormBuilder<
        {
            city?: string;
            street?: string;
            house_nr?: string;
            house_letter?: string;
            house_nr_addition?: string;
            postal_code?: string;
        },
        { save: boolean }
    >(address || {}, (values, _e, data) => {
        setSubmitting(true);

        validateAddress(values)
            .then(() => {
                setEditing(false);
                form.setErrors(null);
                onAddressSubmit(data.save, form.values);
            })
            .catch((err: ResponseError) => {
                form.setErrors(err.data.errors);
            })
            .finally(() => {
                form.setIsLocked(false);
                setSubmitting(false);
            });
    });

    const submitAddressForm = form.submit;

    const getAddressString = useCallback((address: AddressType) => {
        return [
            address?.city,
            address?.street,
            [address?.house_nr, address?.house_letter].filter((value) => value).join(''),
            address?.house_nr_addition,
            address?.postal_code,
        ]
            .filter((value) => value)
            .join(', ');
    }, []);

    const addressFilled = useCallback((address: AddressType) => {
        return !!(address?.city && address?.street && address?.house_nr && address?.postal_code);
    }, []);

    const editButton = (
        <button
            className={classNames('button button-sm', isMobile ? 'button-light button-fill' : 'button-text')}
            onClick={() => setEditing(true)}
            data-dusk="productReserveAddressPreviewEdit">
            <em className="mdi mdi-pencil-outline icon-start" />
            Wijzigen
        </button>
    );

    useEffect(() => {
        if (!address) {
            setEditing(true);
        }
    }, [address]);

    useEffect(() => {
        setIsEditingAddress(editing);
    }, [editing, setIsEditingAddress]);

    useEffect(() => {
        if (formSubmitAddressRef) {
            formSubmitAddressRef.current = () => submitAddressForm(null, { save: false });
        }
    }, [formSubmitAddressRef, submitAddressForm]);

    return (
        <div className={'block block-reservation-address form form-compact'} data-dusk={'productReserveAddress'}>
            {address && (
                <div
                    className={classNames('address-overview', editing && 'address-overview-edit')}
                    data-dusk={'productReserveAddressPreview'}>
                    <div className="address-overview-row">
                        <div className="address-overview-icon">
                            <em className="mdi mdi-map-marker-radius-outline" />
                        </div>
                        <div className="address-overview-details">
                            <div className="address-overview-details-title">Adres wijzigen</div>
                            <div
                                className="address-overview-details-subtitle"
                                data-dusk={'productReserveAddressPreviewText'}>
                                {getAddressString(address)}
                            </div>
                        </div>
                        {!isMobile && !editing && <div className="address-overview-actions">{editButton}</div>}
                    </div>

                    {isMobile && !editing && <div className="address-overview-row">{editButton}</div>}
                </div>
            )}
            {editing && (
                <div className="address-form" data-dusk="productReserveAddressForm">
                    <div className="address-form-title">Mijn adresgegevens</div>
                    <div className="row">
                        <div className="col col-xs-12 col-lg-6 form-group">
                            <label className="form-label" htmlFor="reservation_modal_street">
                                {translate('modal_reserve_product.fill_notes.labels.street')}
                            </label>
                            <input
                                className="form-control"
                                id="reservation_modal_street"
                                type="text"
                                value={form.values.street || ''}
                                onChange={(e) => form.update({ street: e.target.value })}
                                data-dusk="productReserveFormStreet"
                                autoComplete="address-line1"
                                aria-label={translate('modal_reserve_product.fill_notes.labels.street')}
                            />
                            <FormError error={form.errors?.street} />
                        </div>
                        <div className="col col-xs-12 col-lg-6">
                            <div className="row">
                                <div className="col col-xs-6 col-lg-6 form-group">
                                    <label className="form-label" htmlFor="reservation_modal_house_nr">
                                        {translate('modal_reserve_product.fill_notes.labels.house_nr')}
                                    </label>
                                    <input
                                        className="form-control"
                                        id="reservation_modal_house_nr"
                                        type="text"
                                        value={form.values.house_nr || ''}
                                        onChange={(e) => form.update({ house_nr: e.target.value })}
                                        data-dusk="productReserveFormHouseNumber"
                                        autoComplete="address-line2"
                                        aria-label={translate('modal_reserve_product.fill_notes.labels.house_nr')}
                                    />
                                    <FormError error={form.errors?.house_nr} />
                                </div>
                                <div className="col col-xs-6 col-lg-6 form-group">
                                    <label className="form-label" htmlFor="reservation_modal_house_letter">
                                        {translate('modal_reserve_product.fill_notes.labels.house_letter')}
                                    </label>
                                    <input
                                        className="form-control"
                                        id="reservation_modal_house_letter"
                                        type="text"
                                        maxLength={1}
                                        value={form.values.house_letter || ''}
                                        onChange={(e) => form.update({ house_letter: e.target.value })}
                                        data-dusk="productReserveFormHouseLetter"
                                        aria-label={translate('modal_reserve_product.fill_notes.labels.house_letter')}
                                    />
                                    <FormError error={form.errors?.house_letter} />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col col-xs-12 col-lg-6">
                            <div className="row">
                                <div className="col col-xs-6 col-lg-6 form-group">
                                    <label className="form-label" htmlFor="reservation_modal_house_nr_addition">
                                        {translate('modal_reserve_product.fill_notes.labels.house_nr_addition')}
                                    </label>
                                    <input
                                        className="form-control"
                                        id="reservation_modal_house_nr_addition"
                                        type="text"
                                        value={form.values.house_nr_addition || ''}
                                        onChange={(e) => form.update({ house_nr_addition: e.target.value })}
                                        data-dusk="productReserveFormHouseNumberAddition"
                                        autoComplete="address-line3"
                                        aria-label={translate(
                                            'modal_reserve_product.fill_notes.labels.house_nr_addition',
                                        )}
                                    />
                                    <FormError error={form.errors?.house_nr_addition} />
                                </div>
                                <div className="col col-xs-6 col-lg-6 form-group">
                                    <label className="form-label" htmlFor="reservation_modal_postal_code">
                                        {translate('modal_reserve_product.fill_notes.labels.postal_code')}
                                    </label>
                                    <input
                                        className="form-control"
                                        id="reservation_modal_postal_code"
                                        type="text"
                                        value={form.values.postal_code || ''}
                                        onChange={(e) => form.update({ postal_code: e.target.value })}
                                        data-dusk="productReserveFormPostalCode"
                                        autoComplete="postal_code"
                                        aria-label={translate('modal_reserve_product.fill_notes.labels.postal_code')}
                                    />
                                    <FormError error={form.errors?.postal_code} />
                                </div>
                            </div>
                        </div>
                        <div className="col col-xs-12 col-lg-6 form-group">
                            <label className="form-label" htmlFor="reservation_modal_city">
                                {translate('modal_reserve_product.fill_notes.labels.city')}
                            </label>
                            <input
                                className="form-control"
                                id="reservation_modal_city"
                                type="text"
                                value={form.values.city || ''}
                                onChange={(e) => form.update({ city: e.target.value })}
                                data-dusk="productReserveFormCity"
                                autoComplete="address-level2"
                                aria-label={translate('modal_reserve_product.fill_notes.labels.city')}
                            />
                            <FormError error={form.errors?.city} />
                        </div>
                    </div>
                </div>
            )}
            {editing && authIdentity.profile && (
                <div className="address-actions" data-dusk="productReserveAddressActions">
                    <button
                        type="button"
                        className="button button-light button-sm"
                        disabled={Object.values(form.values).filter((value) => !!value).length === 0}
                        data-dusk="productReserveAddressFormClear"
                        onClick={() =>
                            form.update({
                                postal_code: '',
                                street: '',
                                house_nr: '',
                                house_letter: '',
                                house_nr_addition: '',
                                city: '',
                            })
                        }>
                        Velden leeg maken
                    </button>

                    <div className="flex flex-grow hide-sm" />

                    {addressFilled(address) && (
                        <button
                            type="button"
                            className="button button-light button-sm"
                            data-dusk="productReserveAddressFormCancel"
                            disabled={submitting}
                            onClick={() => {
                                setEditing(false);
                                form.update(address);
                                onAddressSubmit(false, address);
                            }}>
                            Annuleren
                        </button>
                    )}
                    {!addressProfile && (
                        <button
                            type="button"
                            className="button button-primary-outline button-sm"
                            disabled={submitting || !addressFilled(form.values)}
                            data-dusk="productReserveAddressFormApply"
                            onClick={() => submitAddressForm(null, { save: false })}>
                            Doorgaan zonder opslaan
                        </button>
                    )}
                    <button
                        type="button"
                        className="button button-primary button-sm"
                        disabled={submitting || !addressFilled(form.values)}
                        data-dusk="productReserveAddressFormSave"
                        onClick={() => submitAddressForm(null, { save: true })}>
                        Opslaan en doorgaan
                    </button>
                </div>
            )}
        </div>
    );
}
