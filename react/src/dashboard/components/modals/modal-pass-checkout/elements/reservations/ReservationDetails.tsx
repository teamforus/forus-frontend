import React from 'react';
import { currencyFormat } from '../../../../../helpers/string';
import useTranslate from '../../../../../hooks/useTranslate';
import { PassReservation } from '../../../../../props/models/PassCheckout';
import { ProductLink, ReservationLink } from '../checkout/CheckoutLinks';
import CheckoutPriceRow from '../checkout/CheckoutPriceRow';

export function reservationName(reservation: PassReservation) {
    return [reservation.first_name, reservation.last_name].filter(Boolean).join(' ').trim();
}

export function reservationDiscount(reservation: PassReservation) {
    if (reservation.price_type === 'discount_fixed') {
        return currencyFormat(Number(reservation.price_discount));
    }

    if (reservation.price_type === 'discount_percentage') {
        return `${Number(reservation.price_discount).toLocaleString('nl-NL')}%`;
    }

    return null;
}

export default function ReservationDetails({
    reservation,
    showBirthDate = false,
    checkoutPrice,
}: {
    reservation: PassReservation;
    showBirthDate?: boolean;
    checkoutPrice?: string;
}) {
    const translate = useTranslate();

    const discount = reservationDiscount(reservation);

    const customer = [reservationName(reservation), showBirthDate && reservation.birth_date_locale]
        .filter(Boolean)
        .join(' · ');

    return (
        <div className="block block-compact-datalist compact-datalist-no-last-border compact-datalist-tight">
            <div className="datalist-row">
                <div className="datalist-key">{translate('modals.modal_pass_checkout.reservation_code')}</div>
                <div className="datalist-value">
                    <ReservationLink reservation={reservation} />
                </div>
            </div>

            <div className="datalist-row">
                <div className="datalist-key">{translate('modals.modal_pass_checkout.product')}</div>
                <div className="datalist-value">
                    <ProductLink productId={reservation.product_id} name={reservation.product_name} />
                </div>
            </div>

            <div className="datalist-row">
                <div className="datalist-key">{translate('modals.modal_pass_checkout.sponsor')}</div>
                <div className="datalist-value">{reservation.fund_organization_name}</div>
            </div>

            {customer && (
                <div className="datalist-row">
                    <div className="datalist-key">{translate('modals.modal_pass_checkout.customer')}</div>
                    <div className="datalist-value">{customer}</div>
                </div>
            )}

            {discount && (
                <div className="datalist-row">
                    <div className="datalist-key">{translate('modals.modal_pass_checkout.discount')}</div>
                    <div className="datalist-value">{discount}</div>
                </div>
            )}

            {checkoutPrice != null && (
                <CheckoutPriceRow priceType={reservation.price_type} checkoutPrice={checkoutPrice} />
            )}
        </div>
    );
}
