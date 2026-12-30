import React from 'react';
import useTranslate from '../../../../../hooks/useTranslate';
import FormBuilder from '../../../../../types/FormBuilder';
import FormGroup from '../../../../elements/forms/elements/FormGroup';
import FormPane from '../../../../elements/forms/elements/FormPane';
import type { CheckoutPayment, PaymentAmounts, PaymentConfirmation } from '../../types';
import PaymentBreakdown from '../payment/PaymentBreakdown';
import PaymentCollection from '../payment/PaymentCollection';
import VoucherDetails from '../payment/VoucherDetails';
import ProductDetails from '../products/ProductDetails';
import ReservationDetails from '../reservations/ReservationDetails';

export default function CheckoutReview({
    payment,
    amounts,
    form,
}: {
    payment: CheckoutPayment;
    amounts: PaymentAmounts;
    form: FormBuilder<PaymentConfirmation>;
}) {
    const translate = useTranslate();

    const voucher = payment.type === 'reservation' ? null : payment.voucher;

    return (
        <>
            <FormPane title={translate('modals.modal_pass_checkout.selection')} dusk="passCheckoutReview">
                {payment.type === 'reservation' && (
                    <ReservationDetails
                        reservation={payment.reservation}
                        checkoutPrice={payment.pricing?.checkoutPrice}
                        showBirthDate
                    />
                )}

                {voucher && (
                    <div
                        className={
                            'block block-compact-datalist compact-datalist-no-last-border compact-datalist-tight'
                        }>
                        {payment.type === 'product' && (
                            <ProductDetails product={payment.product} checkoutPrice={payment.checkoutPrice} />
                        )}

                        <VoucherDetails voucher={voucher} showType />

                        {payment.type === 'budget' && (
                            <div className="datalist-row">
                                <div className="datalist-key">{translate('modals.modal_pass_checkout.category')}</div>
                                <div className="datalist-value">{payment.category.name}</div>
                            </div>
                        )}
                    </div>
                )}
            </FormPane>

            <FormPane title={translate('modals.modal_pass_checkout.breakdown')}>
                <PaymentBreakdown amounts={amounts} />
            </FormPane>

            {amounts.collection && <PaymentCollection collection={amounts.collection} form={form} />}

            <FormPane title={translate('modals.modal_pass_checkout.note')}>
                <FormGroup
                    label={translate('modals.modal_pass_checkout.note_label')}
                    error={form.errors.note}
                    input={(id) => (
                        <textarea
                            id={id}
                            data-dusk="passCheckoutNote"
                            className="form-control r-n"
                            placeholder={translate('modals.modal_pass_checkout.note_placeholder')}
                            disabled={form.isLocked}
                            value={form.values.note}
                            onChange={(event) => {
                                form.setErrors({});
                                form.update({ note: event.target.value });
                            }}
                        />
                    )}
                />
            </FormPane>
        </>
    );
}
