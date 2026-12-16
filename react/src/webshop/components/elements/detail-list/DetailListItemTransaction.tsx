import classNames from 'classnames';
import React from 'react';
import TransactionIconBg from '../../../../../assets/forus-webshop/resources/_webshop-common/assets/img/transaction-icon-bg.svg';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import { WebshopRoutes } from '../../../modules/state_router/RouterBuilder';
import StateNavLink from '../../../modules/state_router/StateNavLink';
import { VoucherPassTransaction } from '../../../props/models/VoucherPass';
import { CardTransaction } from '../../../services/helpers/useComposeVoucherCardData';

export default function DetailListItemTransaction({
    transaction,
    incoming,
    payoutNote,
}: {
    transaction: CardTransaction | VoucherPassTransaction;
    incoming: boolean;
    payoutNote: string | null;
}) {
    const translate = useTranslate();

    const { target, initiator, reimbursement } = transaction;
    const isReimbursement = 'is_reimbursement' in transaction ? transaction.is_reimbursement : !!reimbursement;

    let icon: string;
    let caption: string;

    switch (target) {
        case 'provider':
            if (initiator === 'provider') {
                icon = 'mdi mdi-qrcode';
                caption = translate('voucher.transactions.qr_code');
            } else if (initiator === 'sponsor') {
                icon = 'mdi mdi-storefront-edit-outline';
                caption = translate('voucher.transactions.provider_by_sponsor');
            } else if ('target_locale' in transaction) {
                icon = 'mdi mdi-store-outline';
                caption = transaction.target_locale;
            }
            break;
        case 'iban':
            icon = isReimbursement ? 'mdi mdi-invoice-text-check-outline' : 'mdi mdi-cash-refund';
            caption = isReimbursement
                ? translate('voucher.transactions.reimbursement')
                : translate('voucher.transactions.bank_transfer');
            break;
        case 'top_up':
            icon = 'mdi mdi-cash-plus';
            caption = translate('voucher.transactions.top_up');
            break;
        case 'payout':
            icon = 'mdi mdi-cash-refund';
            caption = translate('voucher.transactions.payout');
            break;
    }

    return (
        <div className={classNames('detail-list-item', incoming && 'detail-list-item-out')}>
            <div className="detail-list-item-icon" aria-hidden="true">
                <TransactionIconBg />
                {icon && <em className={icon} />}
            </div>

            <div className="detail-list-item-details">
                {target === 'provider' && (
                    <div className="detail-list-item-title">
                        {transaction.organization?.name ??
                            ('target_locale' in transaction ? transaction.target_locale : '')}
                    </div>
                )}

                {reimbursement && (
                    <div className="detail-list-item-title">
                        {translate('voucher.transactions.reimbursement')}{' '}
                        <StateNavLink name={WebshopRoutes.REIMBURSEMENT} params={{ id: reimbursement.id }}>
                            #{reimbursement.code}
                        </StateNavLink>
                    </div>
                )}

                {(target === 'top_up' || target === 'payout' || (target === 'iban' && !reimbursement)) && (
                    <div className="detail-list-item-title">
                        {caption}
                        {target === 'payout' && payoutNote ? ` - ${payoutNote}` : ''}
                    </div>
                )}

                <div className="detail-list-item-meta">{transaction.created_at_locale}</div>
            </div>

            <div className="detail-list-item-summary">
                {transaction.amount_locale != null && (
                    <div className="detail-list-item-value">
                        {incoming ? '+' : '-'} {transaction.amount_locale}
                    </div>
                )}

                <div className="detail-list-item-caption">{caption}</div>
            </div>
        </div>
    );
}
