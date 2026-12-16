import React from 'react';
import classNames from 'classnames';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import { WebshopRoutes } from '../../../modules/state_router/RouterBuilder';
import StateNavLink from '../../../modules/state_router/StateNavLink';
import { VoucherPassReservation } from '../../../props/models/VoucherPass';
import Label, { LabelType } from '../label/Label';

const stateLabels: Record<string, LabelType> = {
    pending: 'warning',
    waiting: 'warning',
    accepted: 'success',
};

export default function DetailListItemReservation({ reservation }: { reservation: VoucherPassReservation }) {
    const translate = useTranslate();
    const { product, fund } = reservation;
    const thumbnail = product.photo?.sizes.thumbnail;

    return (
        <div className="detail-list-item">
            <div
                className={classNames('detail-list-item-icon', !thumbnail && 'detail-list-item-icon-fallback')}
                aria-hidden="true">
                {thumbnail ? (
                    <img className="detail-list-item-photo" src={thumbnail} alt="" />
                ) : (
                    <em className="mdi mdi-calendar-outline" />
                )}
            </div>

            <div className="detail-list-item-details">
                <div className="detail-list-item-title">
                    {reservation.can_view_detail ? (
                        <StateNavLink name={WebshopRoutes.RESERVATION} params={{ id: reservation.id }}>
                            #{reservation.code}
                        </StateNavLink>
                    ) : (
                        `#${reservation.code}`
                    )}
                    {' · '}
                    {product.name}
                </div>
                <div className="detail-list-item-meta">
                    <span className="detail-list-item-meta-part">{product.organization.name}</span>
                    <span className="detail-list-item-meta-part">{fund.name}</span>
                    {reservation.created_at_locale && (
                        <span className="detail-list-item-meta-part">{reservation.created_at_locale}</span>
                    )}
                </div>
            </div>

            <div className="detail-list-item-summary">
                <div className="detail-list-item-value">
                    {reservation.external_price_locale ?? reservation.price_voucher_locale}
                </div>
                {reservation.external_price_locale && (
                    <div className="detail-list-item-caption">{translate('product_payment.external')}</div>
                )}
                {reservation.amount_extra_locale && (
                    <div className="detail-list-item-caption">
                        {translate('reservation.details.labels.extra_payment')} {reservation.amount_extra_locale}
                    </div>
                )}
                <Label type={reservation.expired ? 'danger' : (stateLabels[reservation.state] ?? 'default')}>
                    {reservation.expired ? translate('reservation.labels.status.expired') : reservation.state_locale}
                </Label>
            </div>
        </div>
    );
}
