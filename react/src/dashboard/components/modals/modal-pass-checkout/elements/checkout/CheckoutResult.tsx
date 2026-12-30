import React from 'react';
import useTranslate from '../../../../../hooks/useTranslate';
import { CheckoutPaymentMethod, CheckoutTransaction } from '../../../../../props/models/PassCheckout';
import FormPane from '../../../../elements/forms/elements/FormPane';
import TransactionStateLabel from '../../../../elements/resource-states/TransactionStateLabel';
import type { CheckoutPayment, PaymentAmounts } from '../../types';
import PaymentBreakdown from '../payment/PaymentBreakdown';
import ProductDetails from '../products/ProductDetails';
import ReservationDetails from '../reservations/ReservationDetails';

export default function CheckoutResult({
    transaction,
    payment,
    amounts,
    method,
}: {
    transaction: CheckoutTransaction;
    payment: CheckoutPayment;
    amounts: PaymentAmounts;
    method: CheckoutPaymentMethod | null;
}) {
    const translate = useTranslate();
    const transactionId = <span data-dusk="passCheckoutTransactionId">{transaction.id}</span>;

    const status = <TransactionStateLabel transaction={transaction} />;

    const rows: [string, React.ReactNode][] = [
        [translate('modals.modal_pass_checkout.transaction'), transactionId],
        [translate('modals.modal_pass_checkout.status'), status],
        [translate('modals.modal_pass_checkout.date'), transaction.created_at_locale],
    ];

    if (payment.type === 'budget') {
        rows.push(
            [translate('modals.modal_pass_checkout.category'), payment.category.name],
            [translate('modals.modal_pass_checkout.debit'), transaction.amount_locale],
        );

        if (Number(transaction.amount_extra) > 0) {
            rows.push([translate('modals.modal_pass_checkout.extra'), transaction.amount_extra_locale]);
        }
    } else {
        rows.push([translate('modals.modal_pass_checkout.settlement'), transaction.amount_locale]);
    }

    const methodKey = transaction.amount_external_payment_method ?? transaction.amount_extra_payment_method;

    if (methodKey) {
        rows.push([
            translate('modals.modal_pass_checkout.method'),
            method?.key === methodKey ? method.name : methodKey,
        ]);
    }

    return (
        <>
            <FormPane title={translate('modals.modal_pass_checkout.result')} dusk="passCheckoutResult">
                <div className="block block-compact-datalist compact-datalist-no-last-border compact-datalist-tight">
                    {rows.map(([label, value]) => (
                        <div key={label} className="datalist-row">
                            <div className="datalist-key">{label}</div>
                            <div className="datalist-value">{value}</div>
                        </div>
                    ))}
                </div>
            </FormPane>

            {payment.type !== 'budget' && (
                <FormPane title={translate('modals.modal_pass_checkout.breakdown')}>
                    <div className="flex flex-vertical flex-gap-xl">
                        {payment.type === 'reservation' ? (
                            <ReservationDetails
                                reservation={payment.reservation}
                                checkoutPrice={payment.pricing?.checkoutPrice}
                            />
                        ) : (
                            <div
                                className={
                                    'block block-compact-datalist compact-datalist-no-last-border compact-datalist-tight'
                                }>
                                <ProductDetails product={payment.product} checkoutPrice={payment.checkoutPrice} />
                            </div>
                        )}

                        <PaymentBreakdown amounts={amounts} />
                    </div>
                </FormPane>
            )}
        </>
    );
}
