import type {
    CheckoutPaymentMethod,
    CheckoutPaymentRequest,
    PassReservation,
    QuotedPayment,
} from '../../../../props/models/PassCheckout';
import type { CheckoutPayment, PaymentAmounts, PaymentConfirmation } from '../types';
import { budgetAmounts } from './pricing';

export function externalCollection(terms: QuotedPayment | PassReservation): PaymentAmounts['collection'] {
    if (terms.payment_source === 'external' && Number(terms.amount_external) > 0) {
        return { type: 'external', amount: terms.amount_external_locale };
    }

    return null;
}

function paymentCollection(terms: QuotedPayment): PaymentAmounts['collection'] {
    if (Number(terms.amount_extra) > 0) {
        return { type: 'extra', amount: terms.amount_extra_locale };
    }

    return externalCollection(terms);
}

export function quotedAmounts(terms: QuotedPayment): PaymentAmounts {
    return {
        total: terms.user_price_locale,
        debit: terms.amount_voucher_locale,
        collection: paymentCollection(terms),
    };
}

export function paymentAmounts(payment: CheckoutPayment): PaymentAmounts {
    if (payment.type === 'budget') {
        return budgetAmounts(payment.split);
    }

    if (payment.type === 'product') {
        return quotedAmounts(payment.voucher);
    }

    if (payment.pricing) {
        return quotedAmounts(payment.pricing.terms);
    }

    return { total: null, debit: null, collection: externalCollection(payment.reservation) };
}

function collectionMethod(terms: QuotedPayment, method: CheckoutPaymentMethod) {
    const collection = paymentCollection(terms);

    return {
        ...(collection?.type === 'extra' && { amount_extra_payment_method: method.key }),
        ...(collection?.type === 'external' && { amount_external_payment_method: method.key }),
    };
}

export function paymentRequest(payment: CheckoutPayment, confirmation: PaymentConfirmation): CheckoutPaymentRequest {
    const note = confirmation.note.trim();
    const fields = note ? { note } : {};

    if (payment.type === 'reservation') {
        const { reservation, pricing } = payment;

        if (!pricing) {
            return {
                ...fields,
                reservation_id: reservation.id,
                ...(externalCollection(reservation) && { amount_external_payment_method: confirmation.method.key }),
            };
        }

        return {
            ...fields,
            reservation_id: reservation.id,
            checkout_price: pricing.checkoutPrice,
            quote: pricing.terms.quote,
            ...collectionMethod(pricing.terms, confirmation.method),
        };
    }

    if (payment.type === 'product') {
        return {
            ...fields,
            voucher_id: payment.voucher.id,
            product_id: payment.product.id,
            quote: payment.voucher.quote,
            ...(payment.checkoutPrice !== null && { checkout_price: payment.checkoutPrice }),
            ...collectionMethod(payment.voucher, confirmation.method),
        };
    }

    const { split } = payment;

    return {
        ...fields,
        voucher_id: payment.voucher.id,
        product_category_id: payment.category.id,
        amount: (split.debit / 100).toFixed(2),
        ...(split.extra > 0 && {
            amount_extra: (split.extra / 100).toFixed(2),
            amount_extra_payment_method: confirmation.method.key,
        }),
    };
}
