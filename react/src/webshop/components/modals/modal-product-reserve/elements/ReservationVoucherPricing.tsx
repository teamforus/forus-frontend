import React, { Fragment } from 'react';
import { currencyFormat, currencyFormatPositive } from '../../../../../dashboard/helpers/string';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import useAppConfigs from '../../../../hooks/useAppConfigs';
import type { ProductReservationVoucherOption } from '../../../../props/models/ProductReservationOptions';

export default function ReservationVoucherPricing({
    voucher,
    summary = false,
}: {
    voucher: ProductReservationVoucherOption;
    summary?: boolean;
}) {
    const translate = useTranslate();
    const formal = useAppConfigs().communication_type === 'formal';

    const { quote, amount_locale } = voucher;
    const rows: [string, string, string, string?][] = [];
    const priceLabel = translate('modal_reserve_product.pricing.price');

    let explanation: string;

    if (summary && amount_locale !== null) {
        rows.push(['balance', translate('modal_reserve_product.pricing.balance'), amount_locale]);
    }

    if (quote.checkout_price_required) {
        const external = quote.payment_source === 'external';

        if (quote.price_discount !== null) {
            const value = Number(quote.price_discount);

            const discount =
                quote.price_type === 'discount_percentage'
                    ? value.toLocaleString('nl-NL') + '%'
                    : currencyFormat(value);

            rows.push(['discount', translate('modal_reserve_product.pricing.discount'), discount]);
            explanation = translate('modal_reserve_product.pricing.discount_explanation', { discount });
        } else {
            explanation = translate('modal_reserve_product.pricing.checkout_explanation');
        }

        rows.push([
            'price',
            priceLabel,
            translate('modal_reserve_product.pricing.at_checkout'),
            'reservationPriceAtCheckout',
        ]);

        rows.push([
            'method',
            translate('modal_reserve_product.pricing.method'),
            external
                ? translate('modal_reserve_product.pricing.provider')
                : translate('modal_reserve_product.pricing.voucher'),
            external ? 'reservationMethodExternal' : 'reservationMethodVoucher',
        ]);
    } else if (quote.price_type === 'free' || Number(quote.price_user) === 0) {
        rows.push(['price', priceLabel, translate('product.price.free'), 'reservationPriceFree']);
        explanation = translate('modal_reserve_product.pricing.free_explanation');
    } else {
        const extra = currencyFormatPositive(quote.amount_extra);
        const covered = currencyFormatPositive(quote.amount_voucher);
        const external = currencyFormatPositive(quote.amount_external);

        rows.push(['price', priceLabel, currencyFormat(Number(quote.price_user))]);

        if (covered) {
            rows.push(['covered', translate('modal_reserve_product.pricing.covered'), covered]);
        }

        if (external) {
            rows.push(['pay_provider', translate('modal_reserve_product.pricing.pay_provider'), external]);
            explanation = formal
                ? translate('modal_reserve_product.pricing.provider_explanation', { amount: external })
                : translate('modal_reserve_product.pricing.provider_explanation_informal', { amount: external });
        } else if (extra) {
            rows.push(['pay_online', translate('modal_reserve_product.pricing.pay_online'), extra]);

            if (covered) {
                const amounts = { covered, amount: extra };
                explanation = formal
                    ? translate('modal_reserve_product.pricing.split_explanation', amounts)
                    : translate('modal_reserve_product.pricing.split_explanation_informal', amounts);
            } else {
                explanation = formal
                    ? translate('modal_reserve_product.pricing.online_explanation', { amount: extra })
                    : translate('modal_reserve_product.pricing.online_explanation_informal', { amount: extra });
            }
        } else {
            explanation = formal
                ? translate('modal_reserve_product.pricing.covered_explanation')
                : translate('modal_reserve_product.pricing.covered_explanation_informal');
        }
    }

    return (
        <Fragment>
            <span className="reservation-voucher-pricing">
                {rows.map(([key, label, value, dusk]) => (
                    <span key={label} data-dusk={dusk}>
                        <span>{label}</span>
                        <strong data-dusk={`reservationPrice_${key}`}>{value}</strong>
                    </span>
                ))}
            </span>

            {summary && <p className="reservation-selection-description">{explanation}</p>}
        </Fragment>
    );
}
