import React from 'react';
import useTranslate from '../../../../../hooks/useTranslate';
import type { PassBudgetVoucher, QuotedVoucher } from '../../../../../props/models/PassCheckout';
import TableEmptyValue from '../../../../elements/table-empty-value/TableEmptyValue';

export default function VoucherDetails({
    voucher,
    showType = false,
}: {
    voucher: PassBudgetVoucher | QuotedVoucher;
    showType?: boolean;
}) {
    const translate = useTranslate();

    const isProductVoucher = 'type' in voucher && voucher.type === 'product';
    const balanceLabel =
        voucher.balance_locale === null ? translate('modals.modal_pass_checkout.hidden_balance') : undefined;

    return (
        <>
            <div className="datalist-row">
                <div className="datalist-key">{translate('modals.modal_pass_checkout.voucher')}</div>
                <div className="datalist-value">
                    <strong>
                        {voucher.fund.name} #{voucher.id}
                    </strong>
                </div>
            </div>

            <div className="datalist-row">
                <div className="datalist-key">{translate('modals.modal_pass_checkout.sponsor')}</div>
                <div className="datalist-value">{voucher.fund.organization_name}</div>
            </div>

            {showType && (
                <div className="datalist-row">
                    <div className="datalist-key">{translate('modals.modal_pass_checkout.voucher_type')}</div>
                    <div className="datalist-value">
                        {isProductVoucher
                            ? translate('modals.modal_pass_checkout.product_voucher')
                            : translate('modals.modal_pass_checkout.budget_voucher')}
                    </div>
                </div>
            )}

            <div className="datalist-row">
                <div className="datalist-key">{translate('modals.modal_pass_checkout.available_balance')}</div>
                <div className="datalist-value" title={balanceLabel} aria-label={balanceLabel}>
                    {voucher.balance_locale ?? <TableEmptyValue />}
                </div>
            </div>
        </>
    );
}
