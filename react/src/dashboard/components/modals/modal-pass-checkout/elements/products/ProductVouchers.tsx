import React, { useEffect, useState } from 'react';
import useLatestRequest from '../../../../../hooks/useLatestRequest';
import useTranslate from '../../../../../hooks/useTranslate';
import useFilterNext from '../../../../../modules/filter_next/useFilterNext';
import Paginator from '../../../../../modules/paginator/components/Paginator';
import usePaginatorService from '../../../../../modules/paginator/services/usePaginatorService';
import { ResponseError } from '../../../../../props/ApiResponses';
import { PassCheckoutPage, PassProduct, QuotedVoucher } from '../../../../../props/models/PassCheckout';
import usePassCheckoutService from '../../../../../services/PassCheckoutService';
import FormPane from '../../../../elements/forms/elements/FormPane';
import InfoBox from '../../../../elements/info-box/InfoBox';
import LoaderTableCardSection from '../../../../elements/loader-table-card/LoaderTableCardSection';
import LoadingCard from '../../../../elements/loading-card/LoadingCard';
import TableEmptyValue from '../../../../elements/table-empty-value/TableEmptyValue';
import { quotedAmounts } from '../../helpers/payment';
import ProductDetails from './ProductDetails';

const columns = ['voucher', 'balance', 'customer_price', 'debit', 'collect'].map((key) => {
    const label = `modals.modal_pass_checkout.${key}`;

    return { key, label, tooltip: { key, title: label, description: `modals.modal_pass_checkout.tooltips.${key}` } };
});

export default function ProductVouchers({
    organizationId,
    passCode,
    product,
    checkoutPrice,
    initialPage,
    onChoose,
    onError,
}: {
    organizationId: number;
    passCode: string;
    product: PassProduct;
    checkoutPrice: string | null;
    initialPage: number;
    onChoose: (voucher: QuotedVoucher, returnPage: number | null) => void;
    onError: (error: ResponseError) => void;
}) {
    const translate = useTranslate();
    const runLatestRequest = useLatestRequest();

    const paginatorService = usePaginatorService();
    const passCheckoutService = usePassCheckoutService();

    const [paginatorKey] = useState('pass_product_vouchers');
    const [choices, setChoices] = useState<PassCheckoutPage<QuotedVoucher>>(null);

    const [filters, { page, per_page }, updateFilters] = useFilterNext({
        page: initialPage,
        per_page: paginatorService.getPerPage(paginatorKey),
    });

    const loading = choices?.meta.current_page !== page || choices?.meta.per_page !== per_page;

    useEffect(() => {
        runLatestRequest(
            (config) =>
                passCheckoutService.listVouchersForProduct(
                    passCode,
                    product.id,
                    {
                        organization_id: organizationId,
                        page,
                        per_page,
                        ...(checkoutPrice !== null && { checkout_price: checkoutPrice }),
                    },
                    config,
                ),
            {
                onSuccess: ({ data }) => {
                    if (data.meta.current_page > data.meta.last_page) {
                        updateFilters({ page: data.meta.last_page });
                    } else if (data.meta.total === 1) {
                        onChoose(data.data[0], null);
                    } else {
                        setChoices(data);
                    }
                },
                onError,
            },
        );
    }, [
        checkoutPrice,
        onChoose,
        onError,
        organizationId,
        page,
        passCheckoutService,
        passCode,
        per_page,
        product.id,
        runLatestRequest,
        updateFilters,
    ]);

    const renderChoices = () => {
        if (loading) {
            return (
                <LoadingCard type="standalone" description={translate('modals.modal_pass_checkout.loading_vouchers')} />
            );
        }

        if (!choices.data.length) {
            return <InfoBox>{translate('modals.modal_pass_checkout.no_vouchers')}</InfoBox>;
        }

        return (
            <>
                <LoaderTableCardSection columns={columns} inset>
                    {choices.data.map((voucher) => {
                        const { total, debit, collection } = quotedAmounts(voucher);

                        const balanceLabel =
                            voucher.balance_locale === null
                                ? translate('modals.modal_pass_checkout.hidden_balance')
                                : undefined;

                        return (
                            <tr key={voucher.id} data-dusk={`passCheckoutVoucher${voucher.id}`}>
                                <td className="td-wrap">
                                    <div className="text-strong">
                                        {voucher.fund.name} #{voucher.id}
                                    </div>
                                    <div>{voucher.fund.organization_name}</div>
                                    <div className="text-muted">
                                        {voucher.type === 'product'
                                            ? translate('modals.modal_pass_checkout.product_voucher')
                                            : translate('modals.modal_pass_checkout.budget_voucher')}
                                    </div>
                                </td>

                                <td title={balanceLabel} aria-label={balanceLabel} data-dusk="passCheckoutBalance">
                                    {voucher.balance_locale ?? <TableEmptyValue />}
                                </td>
                                <td>{total}</td>
                                <td>{debit}</td>

                                <td>
                                    {collection ? (
                                        <>
                                            <strong>{collection.amount}</strong>
                                            <div>{translate(`modals.modal_pass_checkout.${collection.type}`)}</div>
                                        </>
                                    ) : (
                                        translate('modals.modal_pass_checkout.nothing_due')
                                    )}
                                </td>

                                <td className="table-td-actions text-right">
                                    <button
                                        type="button"
                                        className="button button-primary button-sm"
                                        aria-label={translate('modals.modal_pass_checkout.choose_named_voucher', {
                                            fund: voucher.fund.name,
                                            id: voucher.id,
                                        })}
                                        onClick={() => onChoose(voucher, page)}>
                                        {translate('modals.modal_pass_checkout.choose')}
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </LoaderTableCardSection>

                <Paginator
                    className="table-pagination-compact"
                    hideWhenUnneeded
                    meta={choices.meta}
                    filters={filters}
                    updateFilters={updateFilters}
                    perPageKey={paginatorKey}
                />
            </>
        );
    };

    return (
        <>
            <FormPane title={translate('modals.modal_pass_checkout.selection')}>
                <div className="block block-compact-datalist compact-datalist-no-last-border compact-datalist-tight">
                    <ProductDetails product={product} checkoutPrice={checkoutPrice} />
                </div>
            </FormPane>

            <FormPane title={translate('modals.modal_pass_checkout.choose_voucher')}>{renderChoices()}</FormPane>
        </>
    );
}
