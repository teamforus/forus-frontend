import React from 'react';
import { currencyFormat } from '../../../../../helpers/string';
import useTranslate from '../../../../../hooks/useTranslate';
import { ProductPriceType } from '../../../../../../props/models/BaseProduct';

export default function CheckoutPriceRow({
    priceType,
    checkoutPrice,
}: {
    priceType: ProductPriceType;
    checkoutPrice: string;
}) {
    const translate = useTranslate();

    return (
        <div className="datalist-row">
            <div className="datalist-key">
                {priceType === 'informational'
                    ? translate('modals.modal_pass_checkout.sale_price')
                    : translate('modals.modal_pass_checkout.original_price')}
            </div>
            <div className="datalist-value">{currencyFormat(Number(checkoutPrice))}</div>
        </div>
    );
}
