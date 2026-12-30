import React from 'react';
import useTranslate from '../../../../../hooks/useTranslate';
import type { PaymentAmounts } from '../../types';

export default function PaymentBreakdown({ amounts }: { amounts: PaymentAmounts }) {
    const translate = useTranslate();

    const { total, debit, collection } = amounts;

    if (total === null && !collection) {
        return <div className="form-pane-description">{translate('modals.modal_pass_checkout.stored_terms')}</div>;
    }

    return (
        <div className="block block-compact-datalist compact-datalist-no-last-border compact-datalist-tight">
            {total !== null && (
                <div className="datalist-row" data-dusk="passCheckoutTotal">
                    <div className="datalist-key">{translate('modals.modal_pass_checkout.total')}</div>
                    <div className="datalist-value">{total}</div>
                </div>
            )}

            {debit !== null && (
                <div className="datalist-row" data-dusk="passCheckoutDebit">
                    <div className="datalist-key">{translate('modals.modal_pass_checkout.debit')}</div>
                    <div className="datalist-value">{collection ? debit : <strong>{debit}</strong>}</div>
                </div>
            )}

            {collection && (
                <div className="datalist-row" data-dusk="passCheckoutCollection">
                    <div className="datalist-key">{translate(`modals.modal_pass_checkout.${collection.type}`)}</div>
                    <div className="datalist-value">
                        <strong>{collection.amount}</strong>
                    </div>
                </div>
            )}
        </div>
    );
}
