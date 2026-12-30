import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import classNames from 'classnames';
import { ModalState } from '../../../modules/modals/context/ModalContext';
import { ResponseError } from '../../../props/ApiResponses';
import Organization from '../../../props/models/Organization';
import {
    CheckoutTransaction,
    PassCheckoutSummary,
    PassProduct,
    PassReservation,
    QuotedVoucher,
    ReservationQuote,
} from '../../../props/models/PassCheckout';
import useFormBuilder from '../../../hooks/useFormBuilder';
import usePushDanger from '../../../hooks/usePushDanger';
import useActiveOrganization from '../../../hooks/useActiveOrganization';
import useLatestRequest from '../../../hooks/useLatestRequest';
import usePushApiError from '../../../hooks/usePushApiError';
import useTranslate from '../../../hooks/useTranslate';
import usePassCheckoutService from '../../../services/PassCheckoutService';
import Modal from '../elements/Modal';
import { ModalButton } from '../elements/ModalButton';
import FormGroup from '../../elements/forms/elements/FormGroup';
import FormPane from '../../elements/forms/elements/FormPane';
import FormPaneContainer from '../../elements/forms/elements/FormPaneContainer';
import InfoBox from '../../elements/info-box/InfoBox';
import CheckoutReview from './elements/checkout/CheckoutReview';
import CheckoutResult from './elements/checkout/CheckoutResult';
import PassSummary from './elements/PassSummary';
import BudgetPayment, { type BudgetDraft } from './elements/payment/BudgetPayment';
import ProductPurchase from './elements/products/ProductPurchase';
import ProductVouchers from './elements/products/ProductVouchers';
import ReservationPrice from './elements/reservations/ReservationPrice';
import ReservationRedemption from './elements/reservations/ReservationRedemption';
import { paymentAmounts, paymentRequest } from './helpers/payment';
import { parseCheckoutPrice, splitBudgetPayment, validateBudgetPayment } from './helpers/pricing';
import type { CheckoutPayment, PaymentConfirmation } from './types';

type CheckoutAction = 'budget' | 'products' | 'reservations';
type CheckoutError = ResponseError<ResponseError['data'] & { error?: string }>;

type SubmitAction = {
    label: string;
    disabled: boolean;
    loading?: boolean;
    icon?: string;
    onSubmit: React.SubmitEventHandler<HTMLFormElement>;
};

export type PassCheckoutProps = {
    organization: Organization;
    onCreated?: () => void;
    onRedeemed?: () => void;
};

export default function ModalPassCheckout({
    modal,
    organization,
    onCreated,
    onRedeemed,
}: PassCheckoutProps & { modal: ModalState }) {
    const activeOrganization = useActiveOrganization();

    const translate = useTranslate();
    const pushDanger = usePushDanger();
    const pushApiError = usePushApiError();
    const runLatestRequest = useLatestRequest();

    const passCheckoutService = usePassCheckoutService();

    const [code, setCode] = useState('');
    const [price, setPrice] = useState('');
    const [loading, setLoading] = useState(false);
    const [quoting, setQuoting] = useState(false);
    const [budget, setBudget] = useState<BudgetDraft>(null);
    const [product, setProduct] = useState<PassProduct>(null);
    const [reservationPage, setReservationPage] = useState(1);
    const [error, setError] = useState<string | string[]>(null);
    const [voucherPage, setVoucherPage] = useState<number>(null);
    const [products, setProducts] = useState<PassProduct[]>(null);
    const [payment, setPayment] = useState<CheckoutPayment>(null);
    const [summary, setSummary] = useState<PassCheckoutSummary>(null);
    const [transaction, setTransaction] = useState<CheckoutTransaction>(null);
    const [selectedAction, setSelectedAction] = useState<CheckoutAction>(null);
    const [selectedReservation, setSelectedReservation] = useState<PassReservation>(null);

    const paymentSent = useRef(false);
    const noteSubjectId = useRef<number>(null);
    const stepRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const amounts = useMemo(() => {
        return payment ? paymentAmounts(payment) : null;
    }, [payment]);

    const isCurrentOrganization = activeOrganization?.id === organization.id;

    const productCount = summary?.purchasable_products_count ?? 0;
    const reservationCount = summary?.redeemable_reservations_count ?? 0;

    const actions: { key: CheckoutAction; icon: string; label: string; disabled: boolean }[] = [
        {
            key: 'budget',
            icon: 'currency-eur',
            label: translate('modals.modal_pass_checkout.actions.budget'),
            disabled: !summary?.can_charge_amount,
        },
        {
            key: 'products',
            icon: 'tag-multiple-outline',
            label: translate('modals.modal_pass_checkout.actions.products', { total: productCount }),
            disabled: productCount === 0,
        },
        {
            key: 'reservations',
            icon: 'calendar-outline',
            label: translate('modals.modal_pass_checkout.actions.reservations', { total: reservationCount }),
            disabled: reservationCount === 0,
        },
    ];

    const isLookup = actions.every((item) => item.disabled);
    const action = actions.find((item) => item.key === selectedAction);

    const isProduct = action?.key === 'products';
    const checkoutPrice = product?.checkout_price_required || selectedReservation ? parseCheckoutPrice(price) : null;

    const voucherId = budget?.voucher?.id;
    const split = budget?.voucher ? splitBudgetPayment(budget.amount, budget.voucher.balance) : null;
    const amountErrorKey = budget?.voucher && budget.amount ? validateBudgetPayment(split) : null;
    const amountError = amountErrorKey ? translate(`modals.modal_pass_checkout.${amountErrorKey}`) : null;

    const form = useFormBuilder<PaymentConfirmation>({ note: '', method: null, received: false }, (values) => {
        paymentSent.current = true;
        modal.setProcessing(true);
        form.setErrors({});

        return passCheckoutService
            .storeTransaction(code, { organization_id: organization.id, ...paymentRequest(payment, values) })
            .then((res) => setTransaction(res.data.data))
            .catch((err: CheckoutError) => {
                paymentSent.current = false;
                form.setIsLocked(false);

                if (!err.status || err.status >= 500) {
                    pushDanger(translate('modals.modal_pass_checkout.unknown_result'));
                    resetCheckout();
                    return;
                }

                const errors = err.data?.errors;

                if (payment.type === 'reservation' && (errors?.quote || errors?.checkout_price)) {
                    editPayment();
                    showReservationError(err);
                } else if (errors?.quote || errors?.checkout_price || errors?.product_id) {
                    editPayment();
                    showProductError(err);
                } else if (errors?.amount || errors?.amount_extra || errors?.product_category_id) {
                    editPayment();
                    form.setErrors(errors);
                } else if (
                    errors?.note ||
                    errors?.amount_extra_payment_method ||
                    errors?.amount_external_payment_method
                ) {
                    form.setErrors(errors);
                } else {
                    handleCheckoutError(err);
                }
            })
            .finally(() => modal.setProcessing(false));
    });

    const { setErrors, reset } = form;
    const { method, received } = form.values;

    const hasErrors = Object.keys(form.errors).length > 0;

    const priceError =
        price && checkoutPrice === null
            ? translate('modals.modal_pass_checkout.invalid_price')
            : form.errors.checkout_price;

    const updateBudget = useCallback(
        (draft: BudgetDraft) => {
            if (draft.voucher?.id !== voucherId) {
                reset();
            } else {
                setErrors({});
            }

            setBudget(draft);
        },
        [reset, setErrors, voucherId],
    );

    const chooseProduct = (item: PassProduct) => {
        if (item.id !== product?.id) {
            setPrice('');
            form.reset();
        }

        setProduct(item);
    };

    const chooseVoucher = useCallback(
        (voucher: QuotedVoucher, returnPage: number | null) => {
            if (noteSubjectId.current !== voucher.id) {
                reset();
            }

            noteSubjectId.current = voucher.id;
            setVoucherPage(returnPage);
            setPayment({ type: 'product', voucher, product, checkoutPrice });
        },
        [checkoutPrice, product, reset],
    );

    const chooseReservation = (reservation: PassReservation, page: number) => {
        if (noteSubjectId.current !== reservation.id) {
            reset();
            setPrice('');
        }

        noteSubjectId.current = reservation.id;
        setReservationPage(page);

        if (reservation.checkout_price_required) {
            setSelectedReservation(reservation);
        } else {
            setPayment({ type: 'reservation', reservation, pricing: null });
        }
    };

    const reviewReservation = useCallback(
        (terms: ReservationQuote) => {
            setQuoting(false);
            setPayment({ type: 'reservation', reservation: selectedReservation, pricing: { checkoutPrice, terms } });
        },
        [checkoutPrice, selectedReservation],
    );

    const changePrice = (value: string) => {
        setPrice(value);
        setErrors({});
    };

    const editPayment = () => {
        setPayment(null);
        form.update({ method: null, received: false });
        form.setErrors({});
    };

    const resetAction = useCallback(() => {
        setPrice('');
        setSelectedReservation(null);
        setReservationPage(1);
        setQuoting(false);
        noteSubjectId.current = null;
        setProduct(null);
        setVoucherPage(null);
        setBudget(null);
        setPayment(null);
        setSelectedAction(null);
        reset();
    }, [reset]);

    const resetCheckout = useCallback(() => {
        resetAction();
        setSummary(null);
        setProducts(null);
    }, [resetAction]);

    const handleCheckoutError = useCallback(
        (err: CheckoutError) => {
            const reason = err.data?.error;

            if (reason === 'reservation_unavailable' || err.data?.errors?.reservation_id) {
                setPayment(null);
                setSelectedReservation(null);
                setPrice('');
                reset();
                pushApiError(err);
                return;
            }

            if (
                err.status === 404 ||
                ['pass_inactive', 'voucher_inactive', 'voucher_expired', 'voucher_unavailable'].includes(reason) ||
                err.data?.errors?.voucher_id
            ) {
                resetCheckout();
                setError(
                    err.data?.errors?.voucher_id ||
                        err.data?.message ||
                        translate('modals.modal_pass_checkout.unavailable'),
                );
                return;
            }

            pushApiError(err);
        },
        [pushApiError, reset, resetCheckout, translate],
    );

    const showReservationError = useCallback(
        (err: CheckoutError) => {
            setQuoting(false);

            const errors = err.data?.errors;

            if (errors?.checkout_price && selectedReservation) {
                setErrors({ checkout_price: errors.checkout_price });
            } else if (errors?.quote) {
                pushDanger(errors.quote[0]);
            } else {
                if (!selectedReservation) {
                    resetAction();
                }

                handleCheckoutError(err);
            }
        },
        [handleCheckoutError, pushDanger, resetAction, selectedReservation, setErrors],
    );

    const showProductError = useCallback(
        (err: CheckoutError) => {
            setVoucherPage(null);

            const errors = err.data?.errors;

            if (errors?.checkout_price && product?.checkout_price_required) {
                setErrors({ checkout_price: errors.checkout_price });
            } else if (errors?.quote || errors?.product_id || errors?.checkout_price) {
                setProducts(null);
                setProduct(null);
                setPrice('');
                pushDanger(errors.quote?.[0] || errors.product_id?.[0] || errors.checkout_price?.[0]);
            } else {
                if (!products) {
                    resetAction();
                }

                handleCheckoutError(err);
            }
        },
        [handleCheckoutError, product, products, pushDanger, resetAction, setErrors],
    );

    const lookupPass = () => {
        const compact = code.replace(/[\s-]/g, '').toUpperCase();

        if (!/^[0-9A-F]{16}$/.test(compact)) {
            setError(translate('modals.modal_pass_checkout.invalid_code'));
            return;
        }

        const passCode = compact.match(/.{4}/g).join('-');

        setCode(passCode);
        setError(null);
        setSummary(null);
        setLoading(true);

        runLatestRequest(
            (config) => passCheckoutService.getPassSummary(passCode, { organization_id: organization.id }, config),
            {
                onSuccess: (res) => setSummary(res.data.data),
                onError: (err: ResponseError) => {
                    if (err.status === 404) {
                        setError(translate('modals.modal_pass_checkout.not_found'));
                    } else if (err.data && (err.status === 403 || err.status === 422)) {
                        setError(err.data.errors?.pass_code || err.data.errors?.organization_id || err.data.message);
                    } else {
                        pushApiError(err);
                    }
                },
                onFinally: () => setLoading(false),
            },
        );
    };

    const goBack = () => {
        if (payment) {
            editPayment();
        } else if (selectedReservation) {
            setSelectedReservation(null);
            setQuoting(false);
            setErrors({});
        } else if (voucherPage) {
            setVoucherPage(null);
        } else if (selectedAction) {
            resetAction();
        } else {
            resetCheckout();
        }
    };

    const title = translate('modals.modal_pass_checkout.title');

    let stepTitle = action?.label || translate('modals.modal_pass_checkout.choose_action');
    let submitAction: SubmitAction | null = null;

    if (transaction) {
        stepTitle = translate('modals.modal_pass_checkout.result');
    } else if (isLookup) {
        submitAction = {
            label: translate('modals.modal_pass_checkout.buttons.lookup'),
            disabled: loading || !code.trim(),
            loading,
            icon: 'mdi-magnify',
            onSubmit: lookupPass,
        };
    } else if (payment) {
        const needsConfirmation = !!amounts.collection && (!method || !received);

        stepTitle = translate('modals.modal_pass_checkout.buttons.review');

        submitAction = {
            label:
                payment.type === 'reservation'
                    ? translate('modals.modal_pass_checkout.buttons.redeem')
                    : translate('modals.modal_pass_checkout.buttons.confirm'),
            disabled: form.isLocked || hasErrors || needsConfirmation,
            onSubmit: form.submit,
        };
    } else if (voucherPage) {
        stepTitle = translate('modals.modal_pass_checkout.choose_voucher');
    } else if (selectedReservation) {
        stepTitle = translate('modals.modal_pass_checkout.price');

        submitAction = {
            label: translate('modals.modal_pass_checkout.buttons.quote'),
            disabled: quoting || checkoutPrice === null || hasErrors,
            loading: quoting,
            onSubmit: () => setQuoting(true),
        };
    } else if (action?.key === 'reservations') {
        stepTitle = translate('modals.modal_pass_checkout.choose_reservation');
    } else if (action?.key === 'budget') {
        submitAction = {
            label: translate('modals.modal_pass_checkout.buttons.review'),
            disabled: !budget?.category || !split || !!amountError || hasErrors,
            onSubmit: () => setPayment({ type: 'budget', voucher: budget.voucher, category: budget.category, split }),
        };
    } else if (isProduct && products?.length) {
        submitAction = {
            label: translate('modals.modal_pass_checkout.buttons.load_vouchers'),
            disabled: !product || (product.checkout_price_required && checkoutPrice === null) || hasErrors,
            onSubmit: () => setVoucherPage(1),
        };
    }

    const submitIcon = submitAction?.loading ? 'mdi-loading mdi-spin' : submitAction?.icon;

    useEffect(() => {
        if (!isCurrentOrganization && !modal.processing) {
            modal.close();
        }
    }, [isCurrentOrganization, modal, modal.processing]);

    useEffect(() => {
        if (transaction && isCurrentOrganization) {
            onCreated?.();

            if (payment.type === 'reservation') {
                onRedeemed?.();
            }
        }
    }, [isCurrentOrganization, onCreated, onRedeemed, payment, transaction]);

    useEffect(() => {
        if (isLookup && !modal.loading && !loading) {
            inputRef.current?.focus();
        }
    }, [modal.loading, loading, isLookup, error]);

    useEffect(() => {
        const step = stepRef.current;

        if (!isLookup && step) {
            step.closest('.modal-body')?.scrollTo({ top: 0, behavior: 'instant' });
            step.focus({ preventScroll: true });
        }
    }, [isLookup, stepTitle]);

    if (!isCurrentOrganization) {
        return null;
    }

    const renderPaymentStep = () => {
        if (transaction) {
            return <CheckoutResult transaction={transaction} payment={payment} amounts={amounts} method={method} />;
        }

        if (payment) {
            return <CheckoutReview payment={payment} amounts={amounts} form={form} />;
        }

        if (selectedReservation) {
            return (
                <ReservationPrice
                    organizationId={organization.id}
                    passCode={code}
                    reservation={selectedReservation}
                    price={price}
                    priceError={priceError}
                    requestedPrice={quoting ? checkoutPrice : null}
                    onPriceChange={changePrice}
                    onQuote={reviewReservation}
                    onError={showReservationError}
                />
            );
        }

        if (action.key === 'reservations') {
            return (
                <ReservationRedemption
                    organizationId={organization.id}
                    passCode={code}
                    initialPage={reservationPage}
                    onChoose={chooseReservation}
                    onError={showReservationError}
                />
            );
        }

        if (voucherPage) {
            return (
                <ProductVouchers
                    organizationId={organization.id}
                    passCode={code}
                    product={product}
                    checkoutPrice={checkoutPrice}
                    initialPage={voucherPage}
                    onChoose={chooseVoucher}
                    onError={showProductError}
                />
            );
        }

        if (isProduct) {
            return (
                <ProductPurchase
                    organizationId={organization.id}
                    passCode={code}
                    products={products}
                    product={product}
                    price={price}
                    priceError={priceError}
                    setProducts={setProducts}
                    onSelect={chooseProduct}
                    onPriceChange={changePrice}
                    onError={showProductError}
                />
            );
        }

        return (
            <BudgetPayment
                organizationId={organization.id}
                passCode={code}
                budget={budget}
                setBudget={updateBudget}
                split={split}
                amountError={amountError}
                errors={form.errors}
            />
        );
    };

    return (
        <div role="dialog" aria-modal="true" aria-label={title}>
            <Modal
                modal={modal}
                dusk="modalPassCheckout"
                size="lg"
                processing={modal.processing}
                onSubmit={(event) => {
                    event.preventDefault();

                    if (modal.loading || paymentSent.current || !submitAction || submitAction.disabled) {
                        return;
                    }

                    submitAction.onSubmit(event);
                }}
                head={
                    <div className="modal-header">
                        <div className="modal-header-title">{title}</div>

                        <button
                            type="button"
                            className="button button-text button-text-padless mdi mdi-close modal-close"
                            aria-label={translate('modals.modal_pass_checkout.buttons.close')}
                            disabled={modal.processing}
                            onClick={modal.close}
                        />
                    </div>
                }
                footer={
                    transaction ? (
                        <ModalButton
                            type="primary"
                            dusk="passCheckoutClose"
                            button={{ onClick: modal.close }}
                            text={translate('modals.modal_pass_checkout.buttons.close')}
                        />
                    ) : (
                        <div className="button-group">
                            {!isLookup && (
                                <ModalButton
                                    type="default"
                                    button={{ onClick: goBack }}
                                    disabled={form.isLocked}
                                    text={translate('modals.modal_pass_checkout.buttons.back')}
                                />
                            )}

                            {submitAction && (
                                <button
                                    type="submit"
                                    data-dusk="passCheckoutSubmit"
                                    className="button button-primary"
                                    aria-busy={submitAction.loading}
                                    disabled={submitAction.disabled}>
                                    {submitIcon && (
                                        <em className={classNames('mdi icon-start', submitIcon)} aria-hidden="true" />
                                    )}
                                    {submitAction.label}
                                </button>
                            )}
                        </div>
                    )
                }>
                <FormPaneContainer>
                    <FormPane title={translate('modals.modal_pass_checkout.pass')}>
                        {isLookup ? (
                            <div aria-live="polite">
                                <FormGroup
                                    required={true}
                                    label={translate('modals.modal_pass_checkout.number')}
                                    error={error}
                                    input={(id) => (
                                        <input
                                            id={id}
                                            ref={inputRef}
                                            data-dusk="passCheckoutCode"
                                            className="form-control"
                                            type="text"
                                            placeholder="1234-ABCD-5678-EF90"
                                            autoComplete="off"
                                            spellCheck={false}
                                            readOnly={loading}
                                            required
                                            value={code}
                                            aria-invalid={!!error}
                                            onChange={(event) => {
                                                setCode(event.target.value);
                                                setError(null);
                                                setSummary(null);
                                            }}
                                        />
                                    )}
                                />

                                {summary && <InfoBox>{translate('modals.modal_pass_checkout.no_actions')}</InfoBox>}
                            </div>
                        ) : (
                            <PassSummary lastFour={code.slice(-4)} provider={organization.name} />
                        )}
                    </FormPane>

                    {!isLookup && (
                        <div ref={stepRef} role="group" aria-label={stepTitle} tabIndex={-1}>
                            {action ? (
                                <FormPaneContainer>{renderPaymentStep()}</FormPaneContainer>
                            ) : (
                                <FormPane title={stepTitle}>
                                    <div className="button-group flex-gap">
                                        {actions.map((item) => (
                                            <ModalButton
                                                key={item.key}
                                                dusk={`passCheckoutAction_${item.key}`}
                                                type="primary-outline"
                                                text={item.label}
                                                disabled={item.disabled}
                                                button={{ icon: item.icon, onClick: () => setSelectedAction(item.key) }}
                                            />
                                        ))}
                                    </div>
                                </FormPane>
                            )}
                        </div>
                    )}
                </FormPaneContainer>
            </Modal>
        </div>
    );
}
