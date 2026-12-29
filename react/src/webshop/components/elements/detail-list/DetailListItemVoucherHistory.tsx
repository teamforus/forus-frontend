import classNames from 'classnames';
import React from 'react';
import TransactionIconBg from '../../../../../assets/forus-webshop/resources/_webshop-common/assets/img/transaction-icon-bg.svg';
import Voucher from '../../../../dashboard/props/models/Voucher';

export default function DetailListItemVoucherHistory({ log }: { log: Voucher['history'][number] }) {
    const danger = log.event === 'deactivated' || log.event.startsWith('expired');
    let icon: string;

    if (danger) {
        icon = 'mdi mdi-close-octagon-outline';
    } else if (log.event === 'activated') {
        icon = 'mdi mdi-ticket';
    } else if (log.event.startsWith('created')) {
        icon = 'mdi mdi-ticket-confirmation';
    }

    return (
        <div className="detail-list-item detail-list-item-out">
            {icon && (
                <div
                    className={classNames('detail-list-item-icon', danger ? 'text-danger' : 'text-primary')}
                    aria-hidden="true">
                    <TransactionIconBg />
                    <em className={icon} />
                </div>
            )}

            <div className="detail-list-item-details">
                <div className="detail-list-item-title">{log.event_locale}</div>
                <div className="detail-list-item-meta">{log.created_at_locale}</div>
            </div>
        </div>
    );
}
