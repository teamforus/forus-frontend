import React, { Fragment, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router';
import ProductDiscount from '../../elements/product-discount/ProductDiscount';
import useAppConfigs from '../../../hooks/useAppConfigs';
import { useStateParams } from '../../../modules/state_router/Router';
import { GoogleMap } from '../../../../dashboard/components/elements/google-map/GoogleMap';
import Provider from '../../../props/models/Provider';
import Product from '../../../props/models/Product';
import type { ProductOffice } from '../../../props/models/Product';
import { useProductService } from '../../../services/ProductService';
import { useProviderService } from '../../../services/ProviderService';
import Markdown from '../../elements/markdown/Markdown';
import { authContext } from '../../../contexts/AuthContext';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import MapMarkerProviderOffice from '../../elements/map-markers/MapMarkerProviderOffice';
import useBookmarkProductToggle from '../../../services/helpers/useBookmarkProductToggle';
import useSetTitle from '../../../hooks/useSetTitle';
import useEnvData from '../../../hooks/useEnvData';
import BlockShowcase from '../../elements/block-showcase/BlockShowcase';
import useSetProgress from '../../../../dashboard/hooks/useSetProgress';
import useLatestRequestWithProgress from '../../../../dashboard/hooks/useLatestRequestWithProgress';
import { clickOnKeyEnter } from '../../../../dashboard/helpers/wcag';
import Section from '../../elements/sections/Section';
import classNames from 'classnames';
import useProductPriceMinLocale from '../../elements/lists/products-list/hooks/useProductPriceMinLocale';
import PaneGroup from '../../elements/block-panel-group/PaneGroup';
import PaneGroupPanel from '../../elements/block-panel-group/PaneGroupPanel';
import BlockOrganizationOffices from '../../elements/block-organization-offices/BlockOrganizationOffices';
import ProductFunds from './elements/ProductFunds';
import ProductGuestActions from './elements/ProductGuestActions';
import ProductPayoutActions from './elements/ProductPayoutActions';
import ProductReservationActions from './elements/ProductReservationActions';
import ProductMedia from './elements/ProductMedia';
import ProductProps from './elements/ProductProps';
import StateNavLink from '../../../modules/state_router/StateNavLink';
import RandomProductsBlock from '../home/elements/RandomProductsBlock';
import { WebshopRoutes } from '../../../modules/state_router/RouterBuilder';
import useIsPayoutInfoProduct from './hooks/useIsPayoutInfoProduct';

export default function ProductsShow() {
    const { id } = useParams();

    const envData = useEnvData();
    const appConfigs = useAppConfigs();
    const { identity: authIdentity, token } = useContext(authContext);

    const setTitle = useSetTitle();
    const translate = useTranslate();
    const setProgress = useSetProgress();
    const runProductRequest = useLatestRequestWithProgress();
    const bookmarkProductToggle = useBookmarkProductToggle();

    const productService = useProductService();
    const providerService = useProviderService();

    const [product, setProduct] = useState<Product>(null);
    const [provider, setProvider] = useState<Provider>(null);

    const isPayoutInfoProduct = useIsPayoutInfoProduct(product, appConfigs);

    const { showBack } = useStateParams<{ showBack: boolean }>();
    const price = useProductPriceMinLocale(product);
    const fundsRef = useRef<HTMLDivElement>(null);

    const showFunds = useCallback(() => {
        fundsRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    const toggleBookmark = useCallback(
        async (e: React.MouseEvent, product: Product) => {
            e.preventDefault();
            e.stopPropagation();

            setProduct({ ...product, bookmarked: await bookmarkProductToggle(product) });
        },
        [bookmarkProductToggle],
    );

    const fetchProvider = useCallback(() => {
        if (!product?.organization_id) {
            return setProvider(null);
        }

        setProgress(0);

        providerService
            .read(product.organization_id)
            .then((res) => setProvider(res.data.data))
            .finally(() => setProgress(100));
    }, [product?.organization_id, setProgress, providerService]);

    const reloadProduct = useCallback(() => {
        runProductRequest((config) => productService.read(parseInt(id), config), {
            onStart: () => setProduct(null),
            onSuccess: (res) => setProduct(res.data.data),
        });
    }, [id, productService, runProductRequest]);

    useEffect(() => {
        reloadProduct();
    }, [reloadProduct, token]);

    useEffect(() => {
        fetchProvider();
    }, [fetchProvider]);

    useEffect(() => {
        if (product?.name && product?.organization?.name && envData?.client_key) {
            setTitle(
                translate('page_state_titles.product', {
                    product_name: product?.name || '',
                    implementation: translate(`implementation_name.${envData?.client_key}`, null, ''),
                    organization_name: product?.organization?.name || '',
                }),
            );
        }
    }, [envData?.client_key, product, product?.name, product?.organization?.name, setTitle, translate]);

    return (
        <BlockShowcase
            narrow={true}
            breadcrumbItems={
                product && [
                    showBack && { name: translate('product.breadcrumbs.back'), back: true },
                    { name: translate('product.breadcrumbs.home'), state: WebshopRoutes.HOME },
                    { name: translate('product.breadcrumbs.products'), state: WebshopRoutes.PRODUCTS },
                    product && { name: product.name },
                ]
            }>
            {product && (
                <Fragment>
                    <Section type={'product'}>
                        <div className="block block-product">
                            <div className="product-overview">
                                <ProductMedia product={product} />

                                <div className="product-overview-details">
                                    <div className="product-overview-provider">
                                        <em className="mdi mdi-storefront-outline" aria-hidden="true" />
                                        <StateNavLink
                                            name={WebshopRoutes.PROVIDER}
                                            params={{ id: product?.organization_id }}
                                            className="product-overview-provider-name">
                                            {product?.organization?.name}
                                        </StateNavLink>

                                        {authIdentity && (
                                            <button
                                                type="button"
                                                className={classNames(
                                                    'block',
                                                    'block-bookmark-toggle',
                                                    'block-bookmark-toggle-compact',
                                                    product.bookmarked && 'active',
                                                )}
                                                onClick={(e) => toggleBookmark(e, product)}
                                                onKeyDown={clickOnKeyEnter}
                                                aria-label={
                                                    product.bookmarked
                                                        ? translate('product.labels.remove_from_favorites')
                                                        : translate('product.labels.add_to_favorites')
                                                }
                                                aria-pressed={product.bookmarked}>
                                                {product.bookmarked ? (
                                                    <em className="mdi mdi-cards-heart" aria-hidden="true" />
                                                ) : (
                                                    <em className="mdi mdi-cards-heart-outline" aria-hidden="true" />
                                                )}
                                            </button>
                                        )}
                                    </div>

                                    <h1 className="product-overview-name" data-dusk="productName">
                                        {product.name}
                                    </h1>
                                    <div className="product-prop-item-category">
                                        <span>{product?.product_category?.name}</span>
                                    </div>

                                    <div className="product-overview-price" data-dusk="productPrice">
                                        {price}
                                        <ProductDiscount discount={product.user_discount} />
                                    </div>

                                    {!authIdentity ? (
                                        <ProductGuestActions
                                            onShowFunds={product.funds.length ? showFunds : undefined}
                                        />
                                    ) : (
                                        <Fragment>
                                            {isPayoutInfoProduct ? (
                                                <ProductPayoutActions />
                                            ) : (
                                                <Fragment>
                                                    {product.funds.length > 0 && (
                                                        <ProductReservationActions
                                                            product={product}
                                                            onShowFunds={showFunds}
                                                            onProductChanged={reloadProduct}
                                                        />
                                                    )}
                                                </Fragment>
                                            )}
                                        </Fragment>
                                    )}
                                </div>
                            </div>

                            <ProductProps product={product} isPayoutInfoProduct={isPayoutInfoProduct} />

                            <PaneGroup>
                                <PaneGroupPanel title={translate('product.labels.description_card')}>
                                    <Markdown content={product.description_html} />
                                </PaneGroupPanel>

                                {product.funds.length > 0 && (
                                    <PaneGroupPanel
                                        title={translate('product.labels.funds_card_title')}
                                        elRef={fundsRef}>
                                        <ProductFunds funds={product.funds} />
                                    </PaneGroupPanel>
                                )}

                                {provider && (
                                    <PaneGroupPanel title={translate('product.labels.provider')} openByDefault={false}>
                                        <BlockOrganizationOffices provider={provider} />
                                    </PaneGroupPanel>
                                )}

                                {appConfigs?.show_product_map && (
                                    <PaneGroupPanel
                                        title={translate('product.labels.locations_on_map')}
                                        openByDefault={false}>
                                        <div className="product-map-container">
                                            <GoogleMap
                                                appConfigs={appConfigs}
                                                mapPointers={product.offices}
                                                mapGestureHandling={'greedy'}
                                                mapGestureHandlingMobile={'none'}
                                                fullscreenPosition={window.google.maps.ControlPosition.TOP_RIGHT}
                                                markerTemplate={(office: ProductOffice) => (
                                                    <MapMarkerProviderOffice
                                                        office={office}
                                                        organization={product.organization}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </PaneGroupPanel>
                                )}
                            </PaneGroup>
                        </div>
                    </Section>

                    <RandomProductsBlock count={3} title={translate('product.other_products')} />
                </Fragment>
            )}
        </BlockShowcase>
    );
}
