import React from 'react';
import StateNavLink from '../../../modules/state_router/StateNavLink';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import TransactionIconBg from '../../../../../assets/forus-webshop/resources/_webshop-common/assets/img/transaction-icon-bg.svg';
import { WebshopRoutes } from '../../../modules/state_router/RouterBuilder';
import { CardTransaction } from '../../../services/helpers/useComposeVoucherCardData';

export default function DetailListItemProductVoucher({ transaction }: { transaction: CardTransaction }) {
    const translate = useTranslate();

    return (
        <div className="detail-list-item">
            <div className="detail-list-item-icon" aria-hidden="true">
                <TransactionIconBg />
                <em className="mdi mdi-tag-multiple-outline" />
            </div>

            <div className="detail-list-item-details">
                <div className="detail-list-item-title">
                    {transaction.product_reservation ? (
                        <>
                            {translate('voucher.transactions.reservation')}{' '}
                            <StateNavLink
                                name={WebshopRoutes.RESERVATION}
                                params={{ id: transaction.product_reservation.id }}>
                                #{transaction.product_reservation.code}
                            </StateNavLink>
                        </>
                    ) : (
                        transaction.product.name
                    )}
                </div>
                <div className="detail-list-item-meta">{transaction.created_at_locale}</div>
            </div>

            <div className="detail-list-item-summary">
                <div className="detail-list-item-value">- {transaction.amount_locale}</div>
                <div className="detail-list-item-caption">{translate('voucher.transactions.reservation')}</div>
            </div>
        </div>
    );
}
