import React from 'react';
import useTranslate from '../../../../../hooks/useTranslate';
import { PassProduct } from '../../../../../props/models/PassCheckout';
import { ProductLink } from '../checkout/CheckoutLinks';
import CheckoutPriceRow from '../checkout/CheckoutPriceRow';

export default function ProductDetails({
    product,
    checkoutPrice,
}: {
    product: PassProduct;
    checkoutPrice: string | null;
}) {
    const translate = useTranslate();

    return (
        <>
            <div className="datalist-row">
                <div className="datalist-key">{translate('modals.modal_pass_checkout.product')}</div>
                <div className="datalist-value">
                    <ProductLink productId={product.id} name={product.name} />
                </div>
            </div>

            {checkoutPrice !== null && (
                <CheckoutPriceRow priceType={product.price_type} checkoutPrice={checkoutPrice} />
            )}
        </>
    );
}
