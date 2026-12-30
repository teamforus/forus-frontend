import React, { useEffect, useState } from 'react';
import useLatestRequest from '../../../../../hooks/useLatestRequest';
import useTranslate from '../../../../../hooks/useTranslate';
import useFilterNext from '../../../../../modules/filter_next/useFilterNext';
import Paginator from '../../../../../modules/paginator/components/Paginator';
import usePaginatorService from '../../../../../modules/paginator/services/usePaginatorService';
import { ResponseError } from '../../../../../props/ApiResponses';
import { PassCheckoutPage, PassReservation } from '../../../../../props/models/PassCheckout';
import usePassCheckoutService from '../../../../../services/PassCheckoutService';
import FormPane from '../../../../elements/forms/elements/FormPane';
import InfoBox from '../../../../elements/info-box/InfoBox';
import LoaderTableCardSection from '../../../../elements/loader-table-card/LoaderTableCardSection';
import LoadingCard from '../../../../elements/loading-card/LoadingCard';
import TableEmptyValue from '../../../../elements/table-empty-value/TableEmptyValue';
import { externalCollection } from '../../helpers/payment';
import { ProductLink, ReservationLink } from '../checkout/CheckoutLinks';
import { reservationDiscount, reservationName } from './ReservationDetails';

const columns = ['code', 'product', 'customer', 'price'].map((key) => {
    const label = `modals.modal_pass_checkout.${key}`;

    return {
        key,
        label,
        tooltip: { key, title: label, description: `modals.modal_pass_checkout.reservation_tooltips.${key}` },
    };
});

export default function ReservationRedemption({
    organizationId,
    passCode,
    initialPage,
    onChoose,
    onError,
}: {
    organizationId: number;
    passCode: string;
    initialPage: number;
    onChoose: (reservation: PassReservation, page: number) => void;
    onError: (error: ResponseError) => void;
}) {
    const translate = useTranslate();
    const runLatestRequest = useLatestRequest();

    const paginatorService = usePaginatorService();
    const passCheckoutService = usePassCheckoutService();

    const [paginatorKey] = useState('pass_reservations');
    const [reservations, setReservations] = useState<PassCheckoutPage<PassReservation>>(null);

    const [filters, { page, per_page }, updateFilters] = useFilterNext({
        page: initialPage,
        per_page: paginatorService.getPerPage(paginatorKey),
    });

    useEffect(() => {
        runLatestRequest(
            (config) =>
                passCheckoutService.listReservations(
                    passCode,
                    { organization_id: organizationId, page, per_page },
                    config,
                ),
            {
                onSuccess: ({ data }) => {
                    if (data.meta.current_page > data.meta.last_page) {
                        updateFilters({ page: data.meta.last_page });
                    } else {
                        setReservations(data);
                    }
                },
                onError,
            },
        );
    }, [onError, organizationId, page, passCheckoutService, passCode, per_page, runLatestRequest, updateFilters]);

    if (reservations?.meta.current_page !== page || reservations?.meta.per_page !== per_page) {
        return (
            <LoadingCard type="standalone" description={translate('modals.modal_pass_checkout.loading_reservations')} />
        );
    }

    if (!reservations.data.length) {
        return <InfoBox>{translate('modals.modal_pass_checkout.no_reservations')}</InfoBox>;
    }

    const renderPrice = (reservation: PassReservation) => {
        const discount = reservationDiscount(reservation);
        const amount = discount ?? externalCollection(reservation)?.amount;

        if (amount) {
            return (
                <>
                    <strong className="nowrap">{amount}</strong>
                    <div>
                        {discount
                            ? translate('modals.modal_pass_checkout.discount')
                            : translate('modals.modal_pass_checkout.collect')}
                    </div>
                </>
            );
        }

        return reservation.checkout_price_required
            ? translate('modals.modal_pass_checkout.price_at_checkout')
            : translate('modals.modal_pass_checkout.nothing_due');
    };

    return (
        <FormPane title={translate('modals.modal_pass_checkout.choose_reservation')}>
            <LoaderTableCardSection columns={columns} inset>
                {reservations.data.map((reservation) => (
                    <tr key={reservation.id} data-dusk={`passCheckoutReservation${reservation.id}`}>
                        <td>
                            <ReservationLink reservation={reservation} />
                        </td>

                        <td className="td-wrap">
                            <div className="text-strong">
                                <ProductLink productId={reservation.product_id} name={reservation.product_name} />
                            </div>
                            <div>
                                {reservation.fund_organization_name}
                                {reservation.expire_at_locale && (
                                    <>
                                        {' · '}
                                        {translate('modals.modal_pass_checkout.expires')}{' '}
                                        <span className="nowrap">{reservation.expire_at_locale}</span>
                                    </>
                                )}
                            </div>
                        </td>

                        <td className="td-wrap">
                            <div className="text-strong">{reservationName(reservation) || <TableEmptyValue />}</div>
                            {reservation.birth_date_locale && <div>{reservation.birth_date_locale}</div>}
                        </td>

                        <td className="td-wrap">{renderPrice(reservation)}</td>

                        <td className="table-td-actions text-right">
                            <button
                                type="button"
                                className="button button-primary button-sm"
                                aria-label={translate('modals.modal_pass_checkout.choose_named_reservation', {
                                    code: reservation.code,
                                })}
                                onClick={() => onChoose(reservation, page)}>
                                {translate('modals.modal_pass_checkout.choose')}
                            </button>
                        </td>
                    </tr>
                ))}
            </LoaderTableCardSection>

            <Paginator
                className="table-pagination-compact"
                hideWhenUnneeded
                meta={reservations.meta}
                filters={filters}
                updateFilters={updateFilters}
                perPageKey={paginatorKey}
            />
        </FormPane>
    );
}
