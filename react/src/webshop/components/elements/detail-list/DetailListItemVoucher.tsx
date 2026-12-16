import React from 'react';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import { VoucherPassVoucher } from '../../../props/models/VoucherPass';

export default function DetailListItemVoucher({ voucher }: { voucher: VoucherPassVoucher }) {
    const translate = useTranslate();

    return (
        <div className="detail-list-item">
            <div className="detail-list-item-icon detail-list-item-icon-voucher" aria-hidden="true">
                <em className="mdi mdi-credit-card-outline" />
            </div>

            <div className="detail-list-item-details">
                <div className="detail-list-item-title">{voucher.product?.name ?? voucher.fund.name}</div>
                <div className="detail-list-item-meta">
                    <span className="detail-list-item-meta-part">
                        {translate('vouchers.card.number')}: {voucher.number}
                    </span>
                    {voucher.last_active_day_locale && (
                        <span className="detail-list-item-meta-part">
                            {translate('vouchers.card.expire')} {voucher.last_active_day_locale}
                        </span>
                    )}
                </div>
            </div>

            {voucher.type === 'regular' && voucher.amount_locale != null && (
                <div className="detail-list-item-summary">
                    <div className="detail-list-item-value">{voucher.amount_locale}</div>
                </div>
            )}
        </div>
    );
}
