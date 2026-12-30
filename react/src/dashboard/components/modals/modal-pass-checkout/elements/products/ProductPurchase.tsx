import React, { useEffect, useId, useMemo } from 'react';
import useLatestRequest from '../../../../../hooks/useLatestRequest';
import useTranslate from '../../../../../hooks/useTranslate';
import { ResponseError } from '../../../../../props/ApiResponses';
import { PassProduct } from '../../../../../props/models/PassCheckout';
import { useHelperService } from '../../../../../services/HelperService';
import usePassCheckoutService from '../../../../../services/PassCheckoutService';
import FormGroup from '../../../../elements/forms/elements/FormGroup';
import FormPane from '../../../../elements/forms/elements/FormPane';
import InfoBox from '../../../../elements/info-box/InfoBox';
import LoadingCard from '../../../../elements/loading-card/LoadingCard';
import SelectControl from '../../../../elements/select-control/SelectControl';
import SelectControlOptionsProduct from '../../../../elements/select-control/templates/SelectControlOptionsProduct';
import CheckoutPrice from '../checkout/CheckoutPrice';

export default function ProductPurchase({
    organizationId,
    passCode,
    products,
    product,
    price,
    priceError,
    setProducts,
    onSelect,
    onPriceChange,
    onError,
}: {
    organizationId: number;
    passCode: string;
    products: PassProduct[] | null;
    product: PassProduct | null;
    price: string;
    priceError: string | string[];
    setProducts: (products: PassProduct[]) => void;
    onSelect: (product: PassProduct) => void;
    onPriceChange: (value: string) => void;
    onError: (error: ResponseError) => void;
}) {
    const productLabelId = useId();
    const translate = useTranslate();
    const runLatestRequest = useLatestRequest();

    const helperService = useHelperService();
    const passCheckoutService = usePassCheckoutService();

    const options = useMemo(() => {
        return products?.map((item) => ({
            ...item,
            dataDusk: `passCheckoutProductOption${item.id}`,
            searchLabel: `${item.name} · ${item.price_locale} (#${item.id})`,
        }));
    }, [products]);

    useEffect(() => {
        if (products) {
            return;
        }

        runLatestRequest(
            (config) =>
                helperService.recursiveLeach((page) =>
                    passCheckoutService.listProducts(
                        passCode,
                        { organization_id: organizationId, page, per_page: 100 },
                        config,
                    ),
                ),
            { onSuccess: setProducts, onError },
        );
    }, [
        helperService,
        onError,
        organizationId,
        passCheckoutService,
        passCode,
        products,
        runLatestRequest,
        setProducts,
    ]);

    if (!products) {
        return <LoadingCard type="standalone" description={translate('modals.modal_pass_checkout.loading_products')} />;
    }

    if (!products.length) {
        return <InfoBox>{translate('modals.modal_pass_checkout.no_products')}</InfoBox>;
    }

    return (
        <>
            <FormPane title={translate('modals.modal_pass_checkout.product')}>
                <FormGroup
                    required
                    label={<span id={productLabelId}>{translate('modals.modal_pass_checkout.choose_product')}</span>}
                    input={(id) => (
                        <SelectControl
                            id={id}
                            ariaLabelledby={productLabelId}
                            dusk="passCheckoutProduct"
                            options={options}
                            optionsComponent={SelectControlOptionsProduct}
                            propKey="id"
                            propValue="searchLabel"
                            value={product?.id}
                            allowSearch
                            multiline
                            placeholder={translate('modals.modal_pass_checkout.search_products')}
                            onChange={(id: number) => onSelect(products.find((item) => item.id === id))}
                        />
                    )}
                />
            </FormPane>

            {product?.checkout_price_required && (
                <CheckoutPrice
                    priceType={product.price_type}
                    value={price}
                    error={priceError}
                    onChange={onPriceChange}
                />
            )}
        </>
    );
}
