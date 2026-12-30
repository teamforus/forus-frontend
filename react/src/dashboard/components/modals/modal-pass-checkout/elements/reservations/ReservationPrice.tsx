import React, { useEffect } from 'react';
import useLatestRequest from '../../../../../hooks/useLatestRequest';
import useTranslate from '../../../../../hooks/useTranslate';
import { ResponseError } from '../../../../../props/ApiResponses';
import { PassReservation, ReservationQuote } from '../../../../../props/models/PassCheckout';
import usePassCheckoutService from '../../../../../services/PassCheckoutService';
import FormPane from '../../../../elements/forms/elements/FormPane';
import CheckoutPrice from '../checkout/CheckoutPrice';
import ReservationDetails from './ReservationDetails';

export default function ReservationPrice({
    organizationId,
    passCode,
    reservation,
    price,
    priceError,
    requestedPrice,
    onPriceChange,
    onQuote,
    onError,
}: {
    organizationId: number;
    passCode: string;
    reservation: PassReservation;
    price: string;
    priceError: string | string[];
    requestedPrice: string | null;
    onPriceChange: (value: string) => void;
    onQuote: (quote: ReservationQuote) => void;
    onError: (error: ResponseError) => void;
}) {
    const translate = useTranslate();
    const runLatestRequest = useLatestRequest();

    const passCheckoutService = usePassCheckoutService();

    useEffect(() => {
        if (requestedPrice === null) {
            return;
        }

        runLatestRequest(
            (config) =>
                passCheckoutService.getReservationQuote(
                    passCode,
                    reservation.id,
                    { organization_id: organizationId, checkout_price: requestedPrice },
                    config,
                ),
            { onSuccess: (res) => onQuote(res.data.data), onError },
        );
    }, [
        onError,
        onQuote,
        organizationId,
        passCheckoutService,
        passCode,
        requestedPrice,
        reservation.id,
        runLatestRequest,
    ]);

    return (
        <>
            <FormPane title={translate('modals.modal_pass_checkout.selection')}>
                <ReservationDetails reservation={reservation} showBirthDate />
            </FormPane>

            <CheckoutPrice
                priceType={reservation.price_type}
                value={price}
                error={priceError}
                disabled={requestedPrice !== null}
                onChange={onPriceChange}
            />
        </>
    );
}
