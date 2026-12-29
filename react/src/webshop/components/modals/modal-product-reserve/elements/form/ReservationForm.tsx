import React, { Fragment, useEffect, useId, useRef, useState } from 'react';
import FormError from '../../../../../../dashboard/components/elements/forms/errors/FormError';
import useFormBuilder from '../../../../../../dashboard/hooks/useFormBuilder';
import usePushDanger from '../../../../../../dashboard/hooks/usePushDanger';
import usePushSuccess from '../../../../../../dashboard/hooks/usePushSuccess';
import useTranslate from '../../../../../../dashboard/hooks/useTranslate';
import type { ModalState } from '../../../../../../dashboard/modules/modals/context/ModalContext';
import type { RequestConfig, RequestConfigData, ResponseError } from '../../../../../../dashboard/props/ApiResponses';
import { useProfileService } from '../../../../../../dashboard/services/ProfileService';
import useAppConfigs from '../../../../../hooks/useAppConfigs';
import useAuthIdentity from '../../../../../hooks/useAuthIdentity';
import type Product from '../../../../../props/models/Product';
import type { ProductFund } from '../../../../../props/models/Product';
import type {
    ProductReservationPassOption,
    ProductReservationVoucherOption,
} from '../../../../../props/models/ProductReservationOptions';
import { useProductReservationService } from '../../../../../services/ProductReservationService';
import type { AddressType } from '../../../../elements/block-reservation-address/BlockReservationAddress';
import { hasHiddenReservationFieldError, reservationErrorStep } from '../../helpers/reservationErrors';
import {
    createReservationDraft,
    hasCompleteAddress,
    reservationFields,
    reservationPayload,
    type ReservationDraft,
} from '../../helpers/reservationFields';
import { Step } from '../../helpers/reservationSteps';
import ReservationAddressForm from './ReservationAddressForm';
import ReservationConfirmation from './ReservationConfirmation';
import ReservationFields from './ReservationFields';
import ReservationAddressPicker from './ReservationAddressPicker';
import ReservationSelectionSummary from './ReservationSelectionSummary';
import ReservationStepHeader from '../ReservationStepHeader';

export default function ReservationForm({
    steps,
    product,
    pass,
    voucher,
    fund,
    draft: previous,
    onBack,
    onRefresh,
    onProductChanged,
    onBooked,
    modal,
}: {
    steps: Step[];
    product: Product;
    pass: ProductReservationPassOption | null;
    voucher: ProductReservationVoucherOption;
    fund: ProductFund;
    draft?: ReservationDraft;
    onBack: (draft: ReservationDraft) => void;
    onRefresh: (draft: ReservationDraft) => void;
    onProductChanged: () => void;
    onBooked: (id: number, checkoutUrl?: string) => void;
    modal: ModalState;
}) {
    const id = useId();
    const configs = useAppConfigs();
    const translate = useTranslate();
    const pushDanger = usePushDanger();
    const identity = useAuthIdentity();
    const pushSuccess = usePushSuccess();

    const profileService = useProfileService();
    const reservationService = useProductReservationService();

    const { reservation } = product;
    const shared = pass?.access_type === 'shared';
    const profileLocked = !!pass && configs.pass_reservation_profile_mode === 'locked';
    const canUseProfile = !profileLocked && !shared && !!identity?.profile;

    const [step, setStep] = useState(Step.Selection);
    const [formChanged, setFormChanged] = useState(false);
    const [saveAddress, setSaveAddress] = useState(false);
    const [uploading, setUploading] = useState<Record<number, boolean>>({});

    const confirming = step === Step.Confirm;
    const form = useFormBuilder<ReservationDraft>(
        createReservationDraft(reservation, voucher.id, pass, profileLocked, previous),
        (values) => {
            const submission = confirming ? book(values) : validateCurrentStep(values);

            return submission.finally(() => form.setIsLocked(false));
        },
    );

    const { values: draft, setValues: setDraft, errors, setErrors, isLocked: submitting } = form;
    const request = useRef<XMLHttpRequest>(null);

    const profileAddress = profileLocked ? pass.addresses.find(({ type }) => type === draft.address_type) : undefined;
    const address = profileLocked ? profileAddress : draft.address;
    const busy = submitting || Object.values(uploading).some(Boolean);
    const optionalAddress = step === Step.Address && reservation.address === 'optional';

    const skipEmptyAddress =
        optionalAddress && !Object.values(address ?? {}).some((value) => String(value ?? '').trim());

    const payOnline = Number(voucher.quote.amount_extra) > 0;

    const confirmLabel = payOnline
        ? translate('modal_reserve_product.confirm_and_pay')
        : translate('modal_reserve_product.confirm_notes.buttons.submit');

    const prefetchAddress =
        canUseProfile && reservation.address !== 'no' && draft.hasProfileAddress === undefined && !draft.skipAddress;

    const changeAddress = (address: AddressType) => {
        setErrors({});
        form.update({ address, skipAddress: false });
    };

    useEffect(() => {
        return () => request.current?.abort();
    }, []);

    useEffect(() => {
        if (formChanged && !submitting && !modal.processing) {
            modal.close();
            onProductChanged();
        }
    }, [formChanged, submitting, modal, modal.processing, onProductChanged]);

    useEffect(() => {
        if (!prefetchAddress) {
            return;
        }

        let active = true;

        profileService
            .profile()
            .then(({ data }) => {
                if (!active) {
                    return;
                }

                const { records } = data;
                const saved: AddressType = {
                    street: records?.street?.[0]?.value_locale,
                    house_number: records?.house_number?.[0]?.value_locale,
                    house_number_addition: records?.house_number_addition?.[0]?.value_locale,
                    postal_code: records?.postal_code?.[0]?.value_locale,
                    city: records?.city?.[0]?.value_locale,
                };

                const complete = hasCompleteAddress(saved);

                setDraft((current) => ({
                    ...current,
                    hasProfileAddress: complete,
                    address: complete && !current.skipAddress ? (current.address ?? saved) : current.address,
                }));
            })
            .catch((error: ResponseError) => {
                if (active) {
                    pushDanger(translate('push.error'), error.data?.message);
                }
            });

        return () => {
            active = false;
        };
    }, [prefetchAddress, profileService, pushDanger, setDraft, translate]);

    const back = () => {
        setErrors({});
        setSaveAddress(false);

        if (step === Step.Selection) {
            onBack(draft);
        } else {
            setStep(steps[steps.indexOf(step) - 1]);
        }
    };

    const next = () => {
        setErrors({});
        setStep(steps[steps.indexOf(step) + 1]);
    };

    const skipAddress = () => {
        form.update({ skipAddress: true });
        setSaveAddress(false);
        next();
    };

    const validateAddress = async (values: ReservationDraft, config: RequestConfig) => {
        const address = {
            ...values.address,
            postal_code: values.address?.postal_code?.replace(/\s/g, '').toUpperCase(),
        };

        await reservationService.validateAddress({ product_id: product.id, ...address }, config);
        changeAddress(address);

        if (canUseProfile && saveAddress && hasCompleteAddress(address)) {
            await profileService.update(address);

            form.update({ hasProfileAddress: true });
            setSaveAddress(false);
            pushSuccess(translate('push.saved'));
        }
    };

    const handleErrors = ({ data, status }: ResponseError) => {
        if (!data) {
            pushDanger(translate('push.error'), translate('modal_reserve_product.error.description'));
            return;
        }

        const errorData = data.errors ?? {};

        if (status !== 422 || !Object.keys(errorData).length) {
            pushDanger(translate('push.error'), data.message);
            return;
        }

        const target = reservationErrorStep(errorData, step);
        const selectionError =
            errorData.pass_profile ||
            errorData.address_type ||
            errorData.skip_birth_date ||
            errorData.quote ||
            errorData.product_id ||
            errorData.pass_id ||
            errorData.voucher_id;

        if (!steps.includes(target) || hasHiddenReservationFieldError(errorData, reservation, profileLocked)) {
            pushDanger(translate('push.error'), translate('modal_reserve_product.error.form_changed'));
            setFormChanged(true);
            return;
        }

        if (selectionError) {
            pushDanger(translate('push.error'), selectionError[0]);
            onRefresh(errorData.skip_birth_date ? { ...draft, skip_birth_date: false } : draft);
            return;
        }

        setErrors(errorData);
        setStep(target);
    };

    const book = (values: ReservationDraft) => {
        const payload = reservationPayload(product, values, profileLocked, voucher.quote);

        modal.setProcessing(true);

        return reservationService
            .reserve(payload)
            .then(({ data }) => {
                onBooked('data' in data ? data.data.id : data.id, data.checkout_url);
            }, handleErrors)
            .finally(() => {
                modal.setProcessing(false);
            });
    };

    const validateCurrentStep = (values: ReservationDraft) => {
        let aborted = false;

        const config: RequestConfigData = {
            onXhr: (xhr) => {
                request.current = xhr;
            },
            onAbort: () => {
                aborted = true;
            },
        };

        const validation =
            step === Step.Address
                ? validateAddress(values, config)
                : reservationService.validateFields(
                      reservationFields(product, values, profileLocked, step === Step.Details),
                      config,
                  );

        const onValidationError = (error: ResponseError) => {
            if (!aborted) {
                handleErrors(error);
            }
        };

        return validation.then(next, onValidationError).finally(() => {
            request.current = null;
        });
    };

    const proceed = (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (busy) {
            return;
        }

        if (skipEmptyAddress) {
            skipAddress();
            return;
        }

        if (step === Step.Address && profileLocked) {
            form.update({ skipAddress: false });
            next();
            return;
        }

        if (step === Step.Selection) {
            next();
            return;
        }

        form.submit();
    };

    return (
        <Fragment>
            <div className="modal-body">
                <ReservationStepHeader
                    step={step}
                    steps={steps}
                    product={product}
                    vouchers={[voucher]}
                    shared={shared}
                />

                <form
                    data-dusk="productReserveForm"
                    id={id}
                    className="modal-section reservation-picker-content form form-compact"
                    noValidate
                    onSubmit={proceed}
                    autoComplete={shared ? 'off' : undefined}
                    aria-busy={submitting}
                    inert={submitting}>
                    {(step === Step.Selection || confirming) && (
                        <ReservationSelectionSummary product={product} pass={pass} voucher={voucher} fund={fund} />
                    )}

                    {step === Step.Details && (
                        <ReservationFields
                            reservation={reservation}
                            profileLocked={profileLocked}
                            form={form}
                            onUploading={(fieldId, active) =>
                                setUploading((current) => ({ ...current, [fieldId]: active }))
                            }
                        />
                    )}

                    {step === Step.Address && profileLocked && (
                        <ReservationAddressPicker
                            addresses={pass.addresses}
                            address={profileAddress}
                            onChange={(address_type) => form.update({ address_type, skipAddress: false })}
                        />
                    )}

                    {step === Step.Address && !profileLocked && (
                        <ReservationAddressForm
                            optional={optionalAddress}
                            shared={shared}
                            address={draft.address}
                            onChange={changeAddress}
                            errors={errors}
                            canUseProfile={canUseProfile}
                            hasProfileAddress={draft.hasProfileAddress}
                            saveAddress={saveAddress}
                            onSaveChange={setSaveAddress}
                        />
                    )}

                    {step === Step.Notes && (
                        <div className="form-group">
                            <label className="form-label" htmlFor={id + '-notes'}>
                                {reservation.note === 'required'
                                    ? translate('modal_reserve_product.fill_notes.labels.notes')
                                    : translate('modal_reserve_product.fill_notes.labels.notes_optional')}
                            </label>
                            <textarea
                                id={id + '-notes'}
                                className="form-control"
                                maxLength={400}
                                required={reservation.note === 'required'}
                                value={draft.user_note ?? ''}
                                onChange={(event) => form.update({ user_note: event.target.value })}
                                data-dusk="productReserveFormNote"
                            />

                            <div className="form-hint">
                                {translate('modal_reserve_product.fill_notes.max_characters')}
                            </div>
                            <FormError error={errors.user_note} duskPrefix="userNoteError" />
                        </div>
                    )}

                    {confirming && <ReservationConfirmation product={product} draft={draft} address={address} />}

                    {confirming && payOnline && (
                        <div className="modal-section-description text-left" data-dusk="reservationPayOnline">
                            {translate('modal_reserve_product.extra_payment.external_link')}
                        </div>
                    )}
                </form>
            </div>

            <div className="modal-footer">
                <div className="flex hide-sm">
                    <button
                        className="button button-light button-sm"
                        type="button"
                        onClick={modal.close}
                        disabled={confirming && submitting}>
                        {translate('modal_reserve_product.close')}
                    </button>
                </div>

                <div className="flex flex-grow flex-end">
                    <button
                        className="button button-light button-sm"
                        type="button"
                        data-dusk="btnBack"
                        onClick={back}
                        disabled={busy}>
                        {translate('modal_reserve_product.buttons.back')}
                    </button>

                    {optionalAddress && !skipEmptyAddress && (
                        <button
                            className="button button-primary-outline button-sm"
                            type="button"
                            disabled={busy}
                            data-dusk="btnSkip"
                            onClick={skipAddress}>
                            {translate('modal_reserve_product.buttons.skip')}
                        </button>
                    )}

                    <button
                        className="button button-primary button-sm"
                        type="submit"
                        form={id}
                        disabled={busy}
                        data-dusk={skipEmptyAddress ? 'btnSkip' : 'btnSubmit'}>
                        {submitting
                            ? translate('modal_reserve_product.buttons.processing')
                            : skipEmptyAddress
                              ? translate('modal_reserve_product.buttons.skip')
                              : confirming
                                ? confirmLabel
                                : translate('modal_reserve_product.buttons.next')}
                    </button>
                </div>
            </div>
        </Fragment>
    );
}
