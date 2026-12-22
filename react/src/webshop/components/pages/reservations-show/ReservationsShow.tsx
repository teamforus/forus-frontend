import React, { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import BlockShowcaseProfile from '../../elements/block-showcase/BlockShowcaseProfile';
import StateNavLink from '../../../modules/state_router/StateNavLink';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import useLatestRequestWithProgress from '../../../../dashboard/hooks/useLatestRequestWithProgress';
import usePushDanger from '../../../../dashboard/hooks/usePushDanger';
import type { ResponseError } from '../../../../dashboard/props/ApiResponses';
import useAuthIdentity from '../../../hooks/useAuthIdentity';
import Reservation from '../../../../dashboard/props/models/Reservation';
import { useProductReservationService } from '../../../services/ProductReservationService';
import { useParams } from 'react-router';
import useAssetUrl from '../../../hooks/useAssetUrl';
import useComposeStateAndExpires from '../reservations/hooks/useComposeStateAndExpires';
import usePayReservationExtra from '../reservations/hooks/usePayReservationExtra';
import useCancelReservation from '../reservations/hooks/useCancelReservation';
import { BooleanParam, useQueryParam } from 'use-query-params';
import classNames from 'classnames';
import TranslateHtml from '../../../../dashboard/components/elements/translate-html/TranslateHtml';
import { WebshopRoutes } from '../../../modules/state_router/RouterBuilder';
import FileUploader from '../../elements/file-uploader/FileUploader';
import Label from '../../elements/label/Label';

export default function ReservationsShow() {
    const { id } = useParams();
    const [checkout] = useQueryParam('checkout', BooleanParam);

    const assetUrl = useAssetUrl();
    const translate = useTranslate();
    const identity = useAuthIdentity();
    const pushDanger = usePushDanger();
    const composeStateAndExpires = useComposeStateAndExpires();

    const productReservationService = useProductReservationService();

    const [reservation, setReservation] = useState<Reservation>(null);

    const [showLoadingBtn, setShowLoadingBtn] = useState(false);
    const [showReservationRefunds, setShowReservationRefunds] = useState(true);
    const [showReservationExtraAmount, setShowReservationExtraAmount] = useState(true);

    const stateData = useMemo(() => {
        return reservation ? composeStateAndExpires(reservation) : null;
    }, [reservation, composeStateAndExpires]);

    const requesterCustomFields = useMemo(() => {
        return reservation?.custom_fields?.filter((field) => field.reservation_field.fillable_by === 'requester');
    }, [reservation?.custom_fields]);

    const providerCustomFields = useMemo(() => {
        return reservation?.custom_fields?.filter((field) => field.reservation_field.fillable_by === 'provider');
    }, [reservation?.custom_fields]);

    const runLatestRequest = useLatestRequestWithProgress();

    const fetchReservation = useCallback(
        ({
            initial = false,
            onPollError,
        }: { initial?: boolean; onPollError?: (error: ResponseError) => void } = {}) => {
            runLatestRequest((config) => productReservationService.read(Number(id), config), {
                onSuccess: ({ data }) => {
                    setReservation(data.data);

                    setShowLoadingBtn(
                        initial && checkout && data.data.state === 'waiting' && data.data.extra_payment?.is_pending,
                    );
                },
                onError: (error: ResponseError) => {
                    if (onPollError && (error.status === 0 || error.status === 408 || error.status >= 500)) {
                        onPollError(error);
                        return;
                    }

                    setReservation(null);
                    setShowLoadingBtn(false);
                    pushDanger(translate('push.error'), error.data?.message);
                },
            });
        },
        [checkout, id, productReservationService, pushDanger, runLatestRequest, translate],
    );

    const reloadReservation = useCallback(() => {
        setReservation(null);
        setShowLoadingBtn(false);
        fetchReservation({ initial: true });
    }, [fetchReservation]);

    const payReservationExtra = usePayReservationExtra(reloadReservation);
    const cancelReservation = useCancelReservation(fetchReservation, reloadReservation);

    useEffect(reloadReservation, [reloadReservation, identity]);

    useEffect(() => {
        if (!checkout || reservation?.state !== 'waiting' || !reservation.extra_payment?.is_pending) {
            return;
        }

        let reported = false;

        const onPollError = (error: ResponseError) => {
            if (!reported) {
                pushDanger(translate('push.error'), error.data?.message);
                reported = true;
            }

            timeout = window.setTimeout(poll, 5000);
        };

        const poll = () => fetchReservation({ onPollError });

        let timeout = window.setTimeout(poll, 5000);

        return () => window.clearTimeout(timeout);
    }, [checkout, fetchReservation, pushDanger, reservation, translate]);

    const hasExtraPayment = Number(reservation?.amount_extra) > 0;

    return (
        <BlockShowcaseProfile
            breadcrumbItems={[
                { name: translate('reservations.breadcrumbs.home'), state: WebshopRoutes.HOME },
                { name: translate('reservations.breadcrumbs.reservations'), state: WebshopRoutes.RESERVATIONS },
                { name: translate('reservations.breadcrumbs.reservation') },
            ]}
            profileHeader={<></>}
            contentDusk={'reservationDetailsPage'}>
            {reservation && (
                <Fragment>
                    <div className="card">
                        <div className="card-section">
                            <div className="block block-reservation" data-dusk="reservationOverview">
                                <div className="reservation-section">
                                    <div className="reservation-media">
                                        <div className="media-preview">
                                            <img
                                                src={
                                                    reservation?.product?.photos[0]?.sizes?.small ||
                                                    reservation.product?.photos[0]?.sizes?.thumbnail ||
                                                    assetUrl('/assets/img/placeholders/product-small.png')
                                                }
                                                alt=""
                                            />
                                        </div>
                                    </div>
                                    <div className="reservation-content">
                                        <div className="reservation-header">
                                            <h1 className="reservation-title">
                                                {translate('reservation.details.title')}
                                            </h1>
                                            <Label type={stateData.stateClass} dusk={stateData.stateDusk}>
                                                {stateData.stateText}
                                            </Label>
                                        </div>
                                        <div className="block block-key-value-list block-key-value-list-pane">
                                            <div className="block-key-value-list-item">
                                                <div className="key-value-list-item-label">
                                                    {translate('reservation.details.labels.title')}
                                                </div>
                                                <div
                                                    className="key-value-list-item-value"
                                                    data-dusk="reservationOverviewTitle">
                                                    <StateNavLink
                                                        name={WebshopRoutes.PRODUCT}
                                                        params={{ id: reservation.product.id }}>
                                                        {reservation.product.name}
                                                    </StateNavLink>
                                                </div>
                                            </div>
                                            <div className="block-key-value-list-item">
                                                <div className="key-value-list-item-label">
                                                    {translate('reservation.details.labels.id')}
                                                </div>
                                                <div
                                                    className="key-value-list-item-value"
                                                    data-dusk="reservationOverviewCode">
                                                    #{reservation.code}
                                                </div>
                                            </div>
                                            <div className="block-key-value-list-item">
                                                <div className="key-value-list-item-label">
                                                    {translate('reservation.details.labels.fund_name')}
                                                </div>
                                                <div
                                                    className="key-value-list-item-value"
                                                    data-dusk="reservationOverviewFundName">
                                                    {reservation.fund.name}
                                                </div>
                                            </div>
                                            {hasExtraPayment && (
                                                <div className="block-key-value-list-item">
                                                    <div className="key-value-list-item-label">
                                                        {translate('reservation.details.labels.amount')}
                                                    </div>
                                                    <div
                                                        className="key-value-list-item-value"
                                                        data-dusk="reservationOverviewVoucherAmount">
                                                        {reservation.amount_voucher_locale}
                                                    </div>
                                                </div>
                                            )}
                                            {hasExtraPayment && (
                                                <div className="block-key-value-list-item">
                                                    <div className="key-value-list-item-label">
                                                        {translate('reservation.details.labels.extra_payment')}
                                                    </div>
                                                    <div
                                                        className="key-value-list-item-value"
                                                        data-dusk="reservationOverviewExtraAmount">
                                                        {reservation.amount_extra_locale}
                                                    </div>
                                                </div>
                                            )}

                                            {reservation.external_price_locale != null ? (
                                                <>
                                                    <div className="block-key-value-list-item">
                                                        <div className="key-value-list-item-label">
                                                            {translate('product_payment.source')}
                                                        </div>
                                                        <div className="key-value-list-item-value">
                                                            {translate('product_payment.external')}
                                                        </div>
                                                    </div>

                                                    <div className="block-key-value-list-item">
                                                        <div className="key-value-list-item-label">
                                                            {translate(
                                                                reservation.state === 'accepted'
                                                                    ? 'product_payment.external_received'
                                                                    : reservation.state === 'pending' &&
                                                                        !reservation.expired
                                                                      ? 'product_payment.external_due'
                                                                      : 'product_payment.external_amount',
                                                            )}
                                                        </div>
                                                        <div className="key-value-list-item-value">
                                                            {reservation.external_price_locale}
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="block-key-value-list-item">
                                                    <div className="key-value-list-item-label">
                                                        {translate('reservation.details.labels.price')}
                                                    </div>
                                                    <div
                                                        className="key-value-list-item-value"
                                                        data-dusk="reservationOverviewAmount">
                                                        {reservation.price_voucher_locale}
                                                        {reservation.checkout_price_required &&
                                                            !reservation.expired && (
                                                                <div>
                                                                    {reservation.payment_source === 'external'
                                                                        ? translate('product_payment.checkout_external')
                                                                        : translate('product_payment.checkout_voucher')}
                                                                </div>
                                                            )}
                                                    </div>
                                                </div>
                                            )}

                                            {reservation.canceled_at &&
                                                reservation.state === 'canceled' &&
                                                reservation.cancellation_note && (
                                                    <div className="block-key-value-list-item">
                                                        <div className="key-value-list-item-label">
                                                            {translate('reservation.details.labels.cancellation_note')}
                                                        </div>
                                                        <div className="key-value-list-item-value">
                                                            {reservation.cancellation_note}
                                                        </div>
                                                    </div>
                                                )}
                                            {reservation.rejected_at && reservation.rejection_note && (
                                                <div className="block-key-value-list-item">
                                                    <div className="key-value-list-item-label">
                                                        {translate('reservation.details.labels.rejection_note')}
                                                    </div>
                                                    <div className="key-value-list-item-value">
                                                        {reservation.rejection_note}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <div className="reservation-actions">
                                            {(reservation.cancelable ||
                                                ['accepted', 'pending', 'waiting'].includes(reservation.state)) &&
                                                !showLoadingBtn && (
                                                    <button
                                                        className="button button-light button-sm"
                                                        data-dusk="btnCancelReservation"
                                                        onClick={(e) => cancelReservation(e, reservation)}>
                                                        <em className="mdi mdi-trash-can-outline icon-start" />
                                                        {translate('reservation.labels.cancel')}
                                                    </button>
                                                )}

                                            {reservation.can_pay_extra && !showLoadingBtn && (
                                                <button
                                                    className="button button-primary button-sm"
                                                    onClick={(e) => payReservationExtra(e, reservation)}>
                                                    <em className="mdi mdi-credit-card-outline icon-start" />
                                                    {translate('reservation.labels.pay_extra')}
                                                </button>
                                            )}

                                            {showLoadingBtn && (
                                                <button className="button button-primary button-sm" disabled>
                                                    <em className="mdi mdi-loading mdi-spin icon-start" />
                                                    {translate('reservation.details.loading')}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {reservation.state === 'waiting' && stateData.expiresIn > 0 && !showLoadingBtn && (
                            <TranslateHtml
                                i18n={'reservation.expiring'}
                                values={stateData}
                                className="card-footer card-footer-warning card-footer-sm"
                            />
                        )}

                        {reservation.state === 'canceled_payment_expired' && (
                            <div className="card-footer card-footer-warning card-footer-sm">
                                {translate('reservation.expired')}
                            </div>
                        )}
                    </div>

                    {reservation.extra_payment && (
                        <div className={classNames('card', 'card-collapsable', showReservationExtraAmount && 'open')}>
                            <div
                                className="card-header"
                                onClick={() => setShowReservationExtraAmount(!showReservationExtraAmount)}>
                                <div className="card-header-wrapper">
                                    <em className="mdi mdi-menu-down card-header-arrow" />
                                    <h2 className="card-heading card-heading-lg">{translate('reservation.title')}</h2>
                                </div>
                            </div>

                            {showReservationExtraAmount && (
                                <div className="card-section">
                                    <div className="block block-key-value-list block-key-value-list-pane">
                                        <div className="block-key-value-list-item">
                                            <div className="key-value-list-item-label">
                                                {translate('reservation.extra_amount.status')}:
                                            </div>
                                            <div className="key-value-list-item-value">
                                                {!reservation.extra_payment.is_fully_refunded &&
                                                    reservation.extra_payment.is_paid && (
                                                        <Label type="success">
                                                            {reservation.extra_payment.state_locale}
                                                        </Label>
                                                    )}

                                                {!reservation.extra_payment.is_fully_refunded &&
                                                    reservation.extra_payment.is_pending && (
                                                        <Label type="default">
                                                            {reservation.extra_payment.state_locale}
                                                        </Label>
                                                    )}

                                                {['failed', 'canceled', 'expired'].includes(
                                                    reservation.extra_payment.state,
                                                ) && (
                                                    <Label type="danger">
                                                        {reservation.extra_payment.state_locale}
                                                    </Label>
                                                )}

                                                {reservation.extra_payment.is_fully_refunded && (
                                                    <Label type="danger">
                                                        {translate('reservation.extra_amount.refunded')}:
                                                    </Label>
                                                )}
                                            </div>
                                        </div>
                                        <div className="block-key-value-list-item">
                                            <div className="key-value-list-item-label">
                                                {translate('reservation.extra_amount.date')}:
                                            </div>
                                            <div className="key-value-list-item-value">
                                                {reservation.extra_payment.paid_at_locale || '-'}
                                            </div>
                                        </div>
                                        <div className="block-key-value-list-item">
                                            <div className="key-value-list-item-label">
                                                {translate('reservation.extra_amount.amount')}:
                                            </div>
                                            <div className="key-value-list-item-value">
                                                {reservation.extra_payment.amount_locale}
                                            </div>
                                        </div>
                                        <div className="block-key-value-list-item">
                                            <div className="key-value-list-item-label">
                                                {translate('reservation.extra_amount.method')}:
                                            </div>
                                            <div className="key-value-list-item-value">
                                                {reservation.extra_payment.method}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="card">
                        <div className="card-header">
                            <div className="card-header-wrapper">
                                <h2 className="card-heading card-heading-lg">
                                    {translate('reservation.details.reservation_fields_title')}
                                </h2>
                            </div>
                        </div>
                        <div className="card-section">
                            <div className="block block-key-value-list">
                                {reservation.identity_email && (
                                    <div className="block-key-value-list-item">
                                        <div className="key-value-list-item-label">
                                            {translate('reservation.labels.email')}
                                        </div>
                                        <div className="key-value-list-item-value">{reservation.identity_email}</div>
                                    </div>
                                )}
                                {reservation.first_name && (
                                    <div className="block-key-value-list-item">
                                        <div className="key-value-list-item-label">
                                            {translate('reservation.labels.first_name')}
                                        </div>
                                        <div className="key-value-list-item-value">{reservation.first_name}</div>
                                    </div>
                                )}
                                {reservation.last_name && (
                                    <div className="block-key-value-list-item">
                                        <div className="key-value-list-item-label">
                                            {translate('reservation.labels.last_name')}
                                        </div>
                                        <div className="key-value-list-item-value">{reservation.last_name}</div>
                                    </div>
                                )}
                                {reservation.phone && (
                                    <div className="block-key-value-list-item">
                                        <div className="key-value-list-item-label">
                                            {translate('reservation.labels.phone')}
                                        </div>
                                        <div className="key-value-list-item-value">{reservation.phone}</div>
                                    </div>
                                )}
                                {reservation.address && (
                                    <div className="block-key-value-list-item">
                                        <div className="key-value-list-item-label">
                                            {translate('reservation.labels.address')}
                                        </div>
                                        <div className="key-value-list-item-value">{reservation.address}</div>
                                    </div>
                                )}
                                {reservation.birth_date && (
                                    <div className="block-key-value-list-item">
                                        <div className="key-value-list-item-label">
                                            {translate('reservation.labels.birth_date')}
                                        </div>
                                        <div className="key-value-list-item-value">{reservation.birth_date_locale}</div>
                                    </div>
                                )}
                                {requesterCustomFields?.map((field, idx) => (
                                    <div className="block-key-value-list-item" key={`${field.id}-${idx}`}>
                                        <div className="key-value-list-item-label">{field.reservation_field.label}</div>
                                        <div className="key-value-list-item-value">
                                            {field.files?.length ? (
                                                <FileUploader
                                                    type="product_reservation_custom_field"
                                                    files={field.files}
                                                    template="compact"
                                                    readOnly={true}
                                                    hideDownloadButton={true}
                                                />
                                            ) : (
                                                field.value || '-'
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {reservation.user_note && (
                                    <div className="block-key-value-list-item">
                                        <div className="key-value-list-item-label">
                                            {translate('reservation.labels.user_note')}
                                        </div>
                                        <div className="key-value-list-item-value">{reservation.user_note}</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {providerCustomFields?.length > 0 && (
                        <div className="card">
                            <div className="card-header">
                                <div className="card-header-wrapper">
                                    <h2 className="card-heading card-heading-lg">
                                        {translate('reservation.details.reservation_fields_for_provider_title')}
                                    </h2>
                                </div>
                            </div>
                            <div className="card-section">
                                <div className="block block-key-value-list">
                                    {providerCustomFields?.map((field, idx) => (
                                        <div className="block-key-value-list-item" key={`${field.id}-${idx}`}>
                                            <div className="key-value-list-item-label">
                                                {field.reservation_field.label}
                                            </div>
                                            <div className="key-value-list-item-value">
                                                {field.files?.length ? (
                                                    <FileUploader
                                                        type="product_reservation_custom_field"
                                                        files={field.files}
                                                        template="compact"
                                                        readOnly={true}
                                                        hideDownloadButton={true}
                                                    />
                                                ) : (
                                                    field.value || '-'
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {reservation?.extra_payment?.refunds?.length > 0 && (
                        <div className={classNames('card', 'card-collapsable', showReservationRefunds && 'open')}>
                            <div
                                className="card-header"
                                onClick={() => setShowReservationRefunds(!showReservationRefunds)}>
                                <div className="card-header-wrapper">
                                    <em className="mdi mdi-menu-down card-header-arrow" />
                                    <h2 className="card-heading card-heading-lg">
                                        {translate('reservation.extra_amount_refund.title')}
                                    </h2>
                                </div>
                            </div>

                            {showReservationRefunds && (
                                <div className="card-section">
                                    <div className="block block-card-table block-card-table-insert-top">
                                        <table>
                                            <tbody>
                                                <tr className="hide-sm">
                                                    <th>{translate('reservation.extra_amount_refund.date')}</th>
                                                    <th>{translate('reservation.extra_amount_refund.amount')}</th>
                                                    <th>{translate('reservation.extra_amount_refund.state')}</th>
                                                </tr>
                                                {reservation.extra_payment.refunds.map((refund) => (
                                                    <tr key={refund.id}>
                                                        <td>
                                                            <div className="block-card-table-item">
                                                                <div className="block-card-table-label show-sm">
                                                                    {translate('reservation.extra_amount_refund.date')}
                                                                </div>
                                                                <div className="block-card-table-value">
                                                                    {refund.created_at_locale}
                                                                </div>
                                                            </div>
                                                            <div className="block-card-table-item show-sm">
                                                                <div className="block-card-table-label">
                                                                    {translate('reservation.extra_amount_refund.state')}
                                                                </div>
                                                                {refund.state == 'refunded' && (
                                                                    <Label type="success">{refund.state_locale}</Label>
                                                                )}

                                                                {['canceled', 'failed'].includes(refund.state) && (
                                                                    <Label type="danger">{refund.state_locale}</Label>
                                                                )}

                                                                {!['refunded', 'canceled', 'failed'].includes(
                                                                    refund.state,
                                                                ) && (
                                                                    <Label type="warning">{refund.state_locale}</Label>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="block-card-table-item">
                                                                <div className="block-card-table-label show-sm">
                                                                    {translate(
                                                                        'reservation.extra_amount_refund.amount',
                                                                    )}
                                                                </div>
                                                                <div className="block-card-table-value">
                                                                    {refund.amount_locale}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="hide-sm">
                                                            <div className="block-card-table-item">
                                                                {refund.state == 'refunded' && (
                                                                    <Label type="success">{refund.state_locale}</Label>
                                                                )}

                                                                {['canceled', 'failed'].includes(refund.state) && (
                                                                    <Label type="danger">{refund.state_locale}</Label>
                                                                )}

                                                                {!['refunded', 'canceled', 'failed'].includes(
                                                                    refund.state,
                                                                ) && (
                                                                    <Label type="warning">{refund.state_locale}</Label>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </Fragment>
            )}
        </BlockShowcaseProfile>
    );
}
