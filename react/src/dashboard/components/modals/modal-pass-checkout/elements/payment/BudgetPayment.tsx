import React, { useEffect, useId } from 'react';
import { useHelperService } from '../../../../../services/HelperService';
import useProductCategoryService from '../../../../../services/ProductCategoryService';
import usePassCheckoutService from '../../../../../services/PassCheckoutService';
import useLatestRequest from '../../../../../hooks/useLatestRequest';
import usePushApiError from '../../../../../hooks/usePushApiError';
import usePushDanger from '../../../../../hooks/usePushDanger';
import useTranslate from '../../../../../hooks/useTranslate';
import { ResponseError, ResponseErrorData } from '../../../../../props/ApiResponses';
import type { PassBudgetVoucher } from '../../../../../props/models/PassCheckout';
import ProductCategory from '../../../../../props/models/ProductCategory';
import FormGroup from '../../../../elements/forms/elements/FormGroup';
import FormPane from '../../../../elements/forms/elements/FormPane';
import InfoBox from '../../../../elements/info-box/InfoBox';
import LoadingCard from '../../../../elements/loading-card/LoadingCard';
import SelectControl from '../../../../elements/select-control/SelectControl';
import { budgetAmounts } from '../../helpers/pricing';
import type { PaymentSplit } from '../../types';
import PaymentBreakdown from './PaymentBreakdown';
import VoucherDetails from './VoucherDetails';

export interface BudgetDraft {
    vouchers: PassBudgetVoucher[];
    categories: ProductCategory[];
    voucher: PassBudgetVoucher | null;
    category: ProductCategory | null;
    amount: string;
}

export default function BudgetPayment({
    organizationId,
    passCode,
    budget,
    setBudget,
    split,
    amountError,
    errors,
}: {
    organizationId: number;
    passCode: string;
    budget: BudgetDraft | null;
    setBudget: (budget: BudgetDraft) => void;
    split: PaymentSplit | null;
    amountError: string | null;
    errors: ResponseErrorData;
}) {
    const voucherLabelId = useId();
    const categoryLabelId = useId();
    const translate = useTranslate();
    const pushDanger = usePushDanger();
    const pushApiError = usePushApiError();
    const runLatestRequest = useLatestRequest();

    const helperService = useHelperService();
    const passCheckoutService = usePassCheckoutService();
    const productCategoryService = useProductCategoryService();

    const balanceError = budget?.voucher?.balance != null ? errors.amount?.[0] : null;

    useEffect(() => {
        if (budget && !balanceError) {
            return;
        }

        runLatestRequest(
            (config) =>
                Promise.all([
                    helperService.recursiveLeach((page) =>
                        passCheckoutService.listBudgetVouchers(
                            passCode,
                            { organization_id: organizationId, page, per_page: 100 },
                            config,
                        ),
                    ),
                    budget?.categories ??
                        helperService.recursiveLeach((page) =>
                            productCategoryService.list({ parent_id: 'null', per_page: 1000, page }, config),
                        ),
                ]),
            {
                onSuccess: ([vouchers, categories]) => {
                    if (balanceError) {
                        const voucher = vouchers.find((item) => item.id === budget.voucher.id);

                        pushDanger(balanceError);
                        setBudget({ ...budget, vouchers, voucher: voucher ?? null });
                        return;
                    }

                    setBudget({
                        vouchers,
                        categories,
                        voucher: vouchers.length === 1 ? vouchers[0] : null,
                        category: null,
                        amount: '',
                    });
                },
                onError: (err: ResponseError) => {
                    pushApiError(err);
                    setBudget({ vouchers: [], categories: [], voucher: null, category: null, amount: '' });
                },
            },
        );
    }, [
        balanceError,
        budget,
        helperService,
        organizationId,
        passCheckoutService,
        passCode,
        productCategoryService,
        pushApiError,
        pushDanger,
        runLatestRequest,
        setBudget,
    ]);

    if (!budget || balanceError) {
        return <LoadingCard type="standalone" description={translate('modals.modal_pass_checkout.loading_options')} />;
    }

    const { vouchers, voucher, categories, category, amount } = budget;

    if (!vouchers.length || !categories.length) {
        return <InfoBox>{translate('modals.modal_pass_checkout.budget_unavailable')}</InfoBox>;
    }

    const options = vouchers.map((item) => ({
        id: item.id,
        name: [
            `${item.fund.name} #${item.id}`,
            item.fund.organization_name,
            item.balance_locale ?? translate('modals.modal_pass_checkout.hidden_balance'),
        ].join(' · '),
    }));

    return (
        <>
            <FormPane title={translate('modals.modal_pass_checkout.voucher')}>
                {vouchers.length === 1 && voucher ? (
                    <div className="block block-compact-datalist compact-datalist-no-last-border compact-datalist-tight">
                        <VoucherDetails voucher={voucher} />
                    </div>
                ) : (
                    <FormGroup
                        required
                        label={
                            <span id={voucherLabelId}>{translate('modals.modal_pass_checkout.choose_voucher')}</span>
                        }
                        input={(id) => (
                            <SelectControl
                                id={id}
                                ariaLabelledby={voucherLabelId}
                                options={options}
                                propKey="id"
                                multiline
                                value={voucher?.id}
                                placeholder={translate('modals.modal_pass_checkout.choose_voucher')}
                                onChange={(voucherId: number) =>
                                    setBudget({ ...budget, voucher: vouchers.find((item) => item.id === voucherId) })
                                }
                            />
                        )}
                    />
                )}
            </FormPane>

            <FormPane title={translate('modals.modal_pass_checkout.payment')}>
                <div className="row">
                    <div className="col col-xs-12 col-md-6">
                        <FormGroup
                            required
                            label={<span id={categoryLabelId}>{translate('modals.modal_pass_checkout.category')}</span>}
                            error={errors.product_category_id}
                            input={(id) => (
                                <SelectControl
                                    id={id}
                                    ariaLabelledby={categoryLabelId}
                                    dusk="passCheckoutCategory"
                                    options={categories}
                                    value={category}
                                    allowSearch
                                    placeholder={translate('modals.modal_pass_checkout.choose_category')}
                                    onChange={(category: ProductCategory) => setBudget({ ...budget, category })}
                                />
                            )}
                        />
                    </div>

                    <div className="col col-xs-12 col-md-6">
                        <FormGroup
                            required
                            label={translate('modals.modal_pass_checkout.purchase_amount')}
                            error={amountError || errors.amount || errors.amount_extra}
                            input={(id) => (
                                <input
                                    id={id}
                                    className="form-control"
                                    type="text"
                                    inputMode="decimal"
                                    data-dusk="passCheckoutAmount"
                                    autoComplete="off"
                                    placeholder="0,00"
                                    value={amount}
                                    onChange={(event) => setBudget({ ...budget, amount: event.target.value })}
                                />
                            )}
                        />
                    </div>
                </div>

                {split && !amountError && <PaymentBreakdown amounts={budgetAmounts(split)} />}
            </FormPane>
        </>
    );
}
