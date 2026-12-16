import React, { Fragment, useCallback, useMemo } from 'react';
import Fund from '../../../../props/models/Fund';
import Voucher from '../../../../../dashboard/props/models/Voucher';
import Product, { ProductFund } from '../../../../props/models/Product';
import StateNavLink from '../../../../modules/state_router/StateNavLink';
import useEnvData from '../../../../hooks/useEnvData';
import useShowTakenByPartnerModal from '../../../../services/helpers/useShowTakenByPartnerModal';
import { useFundService } from '../../../../services/FundService';
import { useNavigateState } from '../../../../modules/state_router/Router';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import useAssetUrl from '../../../../hooks/useAssetUrl';
import PayoutTransaction from '../../../../../dashboard/props/models/PayoutTransaction';
import classNames from 'classnames';
import { WebshopRoutes } from '../../../../modules/state_router/RouterBuilder';
import useProductFundsMeta from '../hooks/useProductFundsMeta';
import useReserveProduct from '../hooks/useReserveProduct';

export default function ProductFunds({
    product,
    funds,
    payouts = [],
    vouchers = [],
}: {
    funds: Array<Fund>;
    product: Product;
    payouts: Array<PayoutTransaction>;
    vouchers: Array<Voucher>;
}) {
    const envData = useEnvData();

    const assetUrl = useAssetUrl();
    const translate = useTranslate();
    const navigateState = useNavigateState();

    const showTakenByPartnerModal = useShowTakenByPartnerModal();

    const fundService = useFundService();
    const reserveProduct = useReserveProduct(product);
    const productMeta = useProductFundsMeta(product, funds, vouchers, payouts);

    const onlyAvailableFunds = useMemo(() => envData?.config?.flags?.productDetailsOnlyAvailableFunds, [envData]);

    const listFunds = useMemo(() => {
        return productMeta?.funds.filter((fund) => !onlyAvailableFunds || fund.meta.isReservationAvailable);
    }, [onlyAvailableFunds, productMeta?.funds]);

    const requestFund = useCallback(
        (fund: ProductFund) => {
            fundService.read(fund.id).then((res) => {
                const fund = res.data.data;
                const fund_id = fund.id;

                if (fund.taken_by_partner) {
                    return showTakenByPartnerModal();
                }

                navigateState(WebshopRoutes.FUND_ACTIVATE, { id: fund_id });
            });
        },
        [fundService, navigateState, showTakenByPartnerModal],
    );

    if (productMeta?.funds?.length === 0) {
        return null;
    }

    if (onlyAvailableFunds && !productMeta?.hasReservableFunds) {
        return null;
    }

    return (
        <div className="product-funds-list">
            {listFunds.map((fund) => (
                <div key={fund.id} className="product-funds-item" data-dusk={`listFundsRow${fund.id}`}>
                    <div className="product-funds-item-media">
                        <img
                            className="product-funds-item-media-img"
                            src={fund.logo?.sizes?.thumbnail || assetUrl('/assets/img/placeholders/fund-thumbnail.png')}
                            alt=""
                        />
                    </div>
                    <div className="product-funds-item-content">
                        <div className="product-funds-item-details">
                            <div className="product-funds-item-details-name" data-dusk="fundName">
                                {fund.name}
                            </div>
                            <div className="product-funds-item-details-props">
                                {/* Price */}
                                {(fund.user_price.type !== 'informational' || fund.checkout_price_required) && (
                                    <Fragment>
                                        <div className="product-funds-item-details-prop product-funds-item-details-prop-price">
                                            <div className="product-funds-item-details-prop-value">
                                                {fund.user_price.type === 'informational'
                                                    ? translate('product_payment.price_at_checkout')
                                                    : fund.user_price.value}
                                            </div>
                                        </div>
                                        <div className="product-funds-item-details-prop-separator" />
                                    </Fragment>
                                )}

                                {((fund.payment_source === 'voucher' && fund.user_price.type !== 'informational') ||
                                    fund.external_payment_required ||
                                    fund.checkout_price_required) && (
                                    <Fragment>
                                        <div className="product-funds-item-details-prop">
                                            <em
                                                className={classNames(
                                                    'mdi',
                                                    fund.payment_source === 'external'
                                                        ? 'mdi-cash-multiple'
                                                        : 'mdi-wallet-outline',
                                                )}
                                                aria-hidden="true"
                                            />
                                            {translate(`product_payment.${fund.payment_source}`)}
                                        </div>
                                        <div className="product-funds-item-details-prop-separator" />
                                    </Fragment>
                                )}

                                {/* Quantity limit */}
                                {fund.limit != null && (
                                    <Fragment>
                                        <div className="product-funds-item-details-prop">
                                            <em className="mdi mdi-account-multiple" />

                                            {translate('product.labels.quantity_limit', { limit: fund.limit })}
                                        </div>
                                        <div className="product-funds-item-details-prop-separator" />
                                    </Fragment>
                                )}

                                {/* Expiration date */}
                                <div className="product-funds-item-details-prop">
                                    <em className="mdi mdi-calendar" />
                                    {translate('product.labels.expire_by_date', {
                                        date: fund.expire_at_locale,
                                    })}
                                </div>
                            </div>
                        </div>
                        <div className="product-funds-item-actions">
                            {fund.meta.isReservationAvailable && (
                                <button
                                    type={'button'}
                                    className="button button-dark button-sm button-flat"
                                    onClick={() => reserveProduct(fund)}
                                    aria-label={translate('product.buttons.buy_label')}
                                    aria-haspopup="dialog"
                                    data-dusk="reserveProduct">
                                    {translate('product.buttons.buy')}
                                </button>
                            )}
                            {fund.external_link_text && fund.external_link_url && (
                                <a
                                    className={classNames(
                                        'button',
                                        fund.linkPrimaryButton ? 'button-primary' : 'button-primary-outline',
                                        'button-sm',
                                    )}
                                    target="_blank"
                                    href={fund.external_link_url}
                                    data-dusk="externalLink"
                                    rel="noreferrer">
                                    {fund.external_link_text}
                                    <em className="mdi mdi-arrow-right icon-right" aria-hidden="true" />
                                </a>
                            )}
                            {fund.showRequestButton && (
                                <StateNavLink
                                    name={WebshopRoutes.FUND_ACTIVATE}
                                    params={{ id: fund.id }}
                                    className="button button-primary button-sm"
                                    dataDusk="fundRequest">
                                    {fund.request_btn_text}
                                    <em className="mdi mdi-arrow-right icon-right" aria-hidden="true" />
                                </StateNavLink>
                            )}
                            {fund.showPendingButton && (
                                <StateNavLink
                                    name={WebshopRoutes.FUND_REQUESTS}
                                    params={{ id: fund.id }}
                                    className="button button-primary-outline button-sm"
                                    dataDusk="fundRequests">
                                    {translate('funds.buttons.is_pending')}
                                </StateNavLink>
                            )}
                            {fund.showActivateButton && (
                                <button
                                    type="button"
                                    className="button button-primary button-sm"
                                    onClick={() => requestFund(fund)}
                                    data-dusk="fundActivate">
                                    {translate('funds.buttons.is_applicable')}
                                    <em className="mdi mdi-arrow-right icon-right" aria-hidden="true" />
                                </button>
                            )}
                            {fund.alreadyReceived && !fund.meta.isReservationAvailable && (
                                <Fragment>
                                    {fund.hasVouchers ? (
                                        <StateNavLink
                                            name={WebshopRoutes.VOUCHER}
                                            params={{ number: fund.vouchers[0].number }}
                                            dataDusk="voucherButton"
                                            className="button button-primary button-sm">
                                            {translate(
                                                `funds.buttons.${fund.key}.already_received`,
                                                {},
                                                'funds.buttons.already_received',
                                            )}

                                            <em className="mdi mdi-arrow-right icon-right" aria-hidden="true" />
                                        </StateNavLink>
                                    ) : (
                                        <Fragment>
                                            <div className="product-funds-item-details-prop-label">
                                                {translate('product.funds.not_available_label')}
                                            </div>
                                            <div
                                                className="product-funds-item-details-prop-value"
                                                data-dusk="notAvailable">
                                                {translate('product.funds.not_available_value')}
                                            </div>
                                        </Fragment>
                                    )}
                                </Fragment>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
