import React, { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ModalState } from '../../../../dashboard/modules/modals/context/ModalContext';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import { useNavigateState } from '../../../modules/state_router/Router';
import { ResponseError } from '../../../../dashboard/props/ApiResponses';
import usePushDanger from '../../../../dashboard/hooks/usePushDanger';
import Product, { ProductFund } from '../../../props/models/Product';
import Voucher from '../../../../dashboard/props/models/Voucher';
import useFormBuilder from '../../../../dashboard/hooks/useFormBuilder';
import { useProductReservationService } from '../../../services/ProductReservationService';
import useComposeVoucherCardData from '../../../services/helpers/useComposeVoucherCardData';
import useAppConfigs from '../../../hooks/useAppConfigs';
import { startOfDay, addDays, getUnixTime, differenceInDays } from 'date-fns';
import useAuthIdentity from '../../../hooks/useAuthIdentity';
import BlockProgressSteps from '../../elements/block-progress-steps/BlockProgressSteps';
import useAssetUrl from '../../../hooks/useAssetUrl';
import BlockVoucherRecords from '../../elements/block-voucher-records/BlockVoucherRecords';
import BlockWarning from '../../elements/block-warning/BlockWarning';
import { currencyFormat, strLimit } from '../../../../dashboard/helpers/string';
import TranslateHtml from '../../../../dashboard/components/elements/translate-html/TranslateHtml';
import FormError from '../../../../dashboard/components/elements/forms/errors/FormError';
import DatePickerControl from '../../../../dashboard/components/elements/forms/controls/DatePickerControl';
import { dateFormat, dateParse } from '../../../../dashboard/helpers/dates';
import Tooltip from '../../elements/tooltip/Tooltip';
import { clickOnKeyEnter } from '../../../../dashboard/helpers/wcag';
import BlockReservationAddress, { AddressType } from '../../elements/block-reservation-address/BlockReservationAddress';
import { useProfileService } from '../../../../dashboard/services/ProfileService';
import { ErrorResponse } from 'react-router';
import usePushSuccess from '../../../../dashboard/hooks/usePushSuccess';
import classNames from 'classnames';
import SelectControl from '../../../../dashboard/components/elements/select-control/SelectControl';
import { WebshopRoutes } from '../../../modules/state_router/RouterBuilder';
import FileUploader from '../../elements/file-uploader/FileUploader';
import FileModel from '../../../../dashboard/props/models/File';
import FormGroupInfo from '../../../../dashboard/components/elements/forms/elements/FormGroupInfo';
import BlockInfoBox from '../../elements/block-info-box/BlockInfoBox';

type VoucherType = Voucher & {
    amount_extra: number;
};

type Field = {
    fullWidth?: boolean;
    description?: string;
    label?: string;
    placeholder?: string;
    required?: boolean;
    key?: string | number;
    dusk?: string;
    type?: 'text' | 'number' | 'boolean' | 'date' | 'file';
    custom?: boolean;
};

export default function ModalProductReserve({
    fund,
    modal,
    product,
    vouchers,
}: {
    fund: ProductFund;
    modal: ModalState;
    product: Product;
    vouchers: Array<Voucher>;
}) {
    const appConfigs = useAppConfigs();
    const authIdentity = useAuthIdentity();

    const assetUrl = useAssetUrl();
    const translate = useTranslate();
    const pushDanger = usePushDanger();
    const pushSuccess = usePushSuccess();
    const navigateState = useNavigateState();

    const profileService = useProfileService();
    const productReservationService = useProductReservationService();

    const composerVoucherCardData = useComposeVoucherCardData();

    const formSubmitAddressRef = useRef<() => void>(null);

    const [STEP_EMAIL_SETUP] = useState(0);
    const [STEP_SELECT_VOUCHER] = useState(1);
    const [STEP_FILL_DATA] = useState(2);
    const [STEP_FILL_ADDRESS] = useState(3);
    const [STEP_FILL_NOTES] = useState(4);
    const [STEP_CONFIRM_DATA] = useState(5);
    const [STEP_EXTRA_PAYMENT] = useState(6);
    const [STEP_RESERVATION_FINISHED] = useState(7);
    const [STEP_ERROR] = useState(8);

    const [submitting, setSubmitting] = useState(false);
    const [skipAddress, setSkipAddress] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string>();
    const [reservationId, setReservationId] = useState(null);
    const [isEditingAddress, setIsEditingAddress] = useState<boolean>(false);
    const [dateMinLimit] = useState(new Date());

    const provider = useMemo(() => product.organization, [product?.organization]);

    const [address, setAddress] = useState<AddressType>(null);
    const [addressProfile, setAddressProfile] = useState<AddressType>(null);

    const hasEmail = useMemo(() => {
        return !!authIdentity.email;
    }, [authIdentity?.email]);

    const checkoutNotice = fund.checkout_price_required && (
        <BlockInfoBox className="block-info-box-primary">
            {fund.user_price.type !== 'informational' && <strong>{fund.user_price.value}</strong>}
            &nbsp;
            <div>{translate(`product_payment.checkout_${fund.payment_source}`)}</div>
        </BlockInfoBox>
    );

    const vouchersList = useMemo(() => {
        return vouchers.map((voucher) => ({
            ...composerVoucherCardData(voucher),
            amount_extra: Number(voucher.query_product.amount_extra),
        }));
    }, [composerVoucherCardData, vouchers]);

    const vouchersNeedExtraPayment = useMemo(() => {
        return vouchersList.filter((item) => item.amount_extra > 0)?.length;
    }, [vouchersList]);

    const [step, setStep] = useState(hasEmail ? STEP_SELECT_VOUCHER : STEP_EMAIL_SETUP);
    const [steps, setSteps] = useState([]);
    const [fields, setFields] = useState<Array<Field>>([]);
    const [customFieldFiles, setCustomFieldFiles] = useState<Record<string, Array<FileModel>>>({});
    const [emptyText] = useState(translate('modal_reserve_product.confirm_notes.labels.empty'));
    const [voucher, setVoucher] = useState<VoucherType>(null);

    const customFieldBooleanOptions = useMemo(() => {
        return [
            { key: null, name: translate('form.placeholders.select_option') },
            { key: 'Nee', name: translate('form.options.no') },
            { key: 'Ja', name: translate('form.options.yes') },
        ];
    }, [translate]);

    const addressFilled = useCallback((address: AddressType) => {
        return !!(address?.city && address?.street && address?.house_nr && address?.postal_code);
    }, []);

    const reservationAddressOptional = useMemo(() => {
        return product.reservation.address === 'optional';
    }, [product.reservation.address]);

    const reservationAddressRequested = useMemo(() => {
        return product.reservation.address !== 'no';
    }, [product.reservation.address]);

    const reservationPhoneRequested = useMemo(() => {
        return product.reservation.phone !== 'no';
    }, [product.reservation.phone]);

    const reservationBirthDateRequested = useMemo(() => {
        return product.reservation.birth_date !== 'no';
    }, [product.reservation.birth_date]);

    const buildReservationPayload = useCallback(
        (
            values: {
                first_name?: string;
                last_name?: string;
                user_note?: string;
                phone?: string;
                birth_date?: string;
                custom_fields?: { [key: string]: Array<string> | string | null };
            },
            includeUserNote: boolean = true,
        ) => {
            return {
                first_name: values.first_name,
                last_name: values.last_name,
                ...(reservationPhoneRequested ? { phone: values.phone } : {}),
                ...(reservationBirthDateRequested ? { birth_date: values.birth_date } : {}),
                ...(includeUserNote ? { user_note: values.user_note } : { user_note: null }),
                ...(!skipAddress && reservationAddressRequested ? address : {}),
                custom_fields: values.custom_fields,
                voucher_id: voucher.id,
                product_id: product.id,
            };
        },
        [
            address,
            product.id,
            reservationAddressRequested,
            reservationBirthDateRequested,
            reservationPhoneRequested,
            skipAddress,
            voucher?.id,
        ],
    );

    const form = useFormBuilder<{
        first_name?: string;
        last_name?: string;
        user_note?: string;
        phone?: string;
        birth_date?: string;
        custom_fields?: { [key: string]: Array<string> | string | null };
    }>(
        {
            first_name: '',
            last_name: '',
            custom_fields: {},
        },
        (values) => {
            setSubmitting(true);

            productReservationService
                .reserve(buildReservationPayload(values))
                .then((res) => {
                    setSubmitting(false);
                    setReservationId(res.data.id);

                    if (res.data.checkout_url) {
                        return (document.location = res.data.checkout_url);
                    }

                    setStep(STEP_RESERVATION_FINISHED);
                })
                .catch((err: ResponseError) => {
                    pushDanger(translate('push.error'), err?.data?.message || err?.data?.errors?.product_id?.[0]);
                    form.setErrors(err.data.errors);

                    if (err.status >= 500 || err?.data?.errors?.product_id?.length > 0) {
                        setStep(STEP_ERROR);
                        setErrorMessage(err?.data?.message || err?.data?.errors?.product_id?.[0]);
                    }
                });
        },
    );

    const back = useCallback(() => {
        setStep(steps[steps.indexOf(step) - 1]);
    }, [step, steps]);

    const next = useCallback(() => {
        setStep(steps[steps.indexOf(step) + 1]);
    }, [step, steps]);

    const finish = useCallback(() => {
        modal.close();
        navigateState(WebshopRoutes.RESERVATIONS);
    }, [modal, navigateState]);

    const onError = useCallback(
        (err: ResponseError, address = false, user_note = false) => {
            const { errors = {}, message } = err.data;

            form.setErrors(errors);
            form.setIsLocked(false);

            if (errors.product_id) {
                errors.product_id?.forEach((error) => pushDanger(translate('push.error'), error));
                setStep(STEP_ERROR);
                setErrorMessage(err?.data?.errors?.product_id?.[0]);
                return;
            }

            if (!errors.product_id && message) {
                pushDanger(translate('push.error'), message);
            }

            setStep(address ? STEP_FILL_ADDRESS : user_note ? STEP_FILL_NOTES : STEP_FILL_DATA);
        },
        [STEP_ERROR, STEP_FILL_ADDRESS, STEP_FILL_DATA, STEP_FILL_NOTES, form, pushDanger, translate],
    );

    const validateFields = useCallback(
        (include_note: boolean = true) => {
            productReservationService
                .validateFields({
                    ...buildReservationPayload(form.values, include_note),
                    user_note_skip: !include_note,
                })
                .then(() => {
                    form.setErrors({});
                    next();
                })
                .catch((err) =>
                    onError(
                        err,
                        false,
                        include_note && err?.data?.errors?.user_note && Object.values(err?.data?.errors).length == 1,
                    ),
                );
        },
        [buildReservationPayload, form, next, onError, productReservationService],
    );

    const validateAddress = useCallback(
        (address: AddressType) => {
            return productReservationService.validateAddress({
                ...address,
                product_id: product?.id,
            });
        },
        [product?.id, productReservationService],
    );

    const confirmSubmit = useCallback(() => {
        form.submit();
    }, [form]);

    const goToReservation = useCallback(() => {
        modal.close();
        navigateState(WebshopRoutes.RESERVATION, { id: reservationId });
    }, [modal, navigateState, reservationId]);

    const goToFinishStep = useCallback(() => {
        if (voucher?.amount_extra > 0) {
            setStep(STEP_EXTRA_PAYMENT);
        } else {
            confirmSubmit();
        }
    }, [STEP_EXTRA_PAYMENT, confirmSubmit, voucher?.amount_extra]);

    const makeReservationField = useCallback(
        (key: string, type: Field['type'], dusk: string = null): Field => {
            const required = product.reservation[key] === 'required';

            return {
                label: translate(`modal_reserve_product.fill_notes.labels.${key}${required ? '' : '_optional'}`),
                placeholder: translate(`modal_reserve_product.fill_notes.placeholders.${key}`),
                required,
                key,
                dusk,
                type,
                custom: false,
            };
        },
        [translate, product.reservation],
    );

    const mapFields = useCallback(
        (customFields = []) => {
            setFields((fields) => {
                if (product.reservation.phone !== 'no') {
                    fields.push(makeReservationField('phone', 'text', 'productReserveFormPhone'));
                }

                if (product.reservation.birth_date !== 'no') {
                    fields.push(makeReservationField('birth_date', 'date', 'birthDate'));
                }

                const _fields = [...fields, ...customFields];

                _fields.forEach((field) => {
                    if (field.type === 'file') {
                        field.fullWidth = true;
                    }
                });

                if (_fields.length > 0) {
                    if (!_fields[_fields.length - 1].fullWidth) {
                        _fields[_fields.length - 1].fullWidth = _fields.length % 2 !== 0;
                    }
                }

                return [..._fields];
            });
        },
        [makeReservationField, product?.reservation?.birth_date, product?.reservation?.phone],
    );

    const fetchProfileAddress = useCallback(() => {
        profileService.profile().then((res) => {
            const address = {
                city: res.data?.records?.city?.[0]?.value_locale,
                street: res.data?.records?.street?.[0]?.value_locale,
                house_nr: res.data?.records?.house_number?.[0]?.value_locale,
                house_letter: res.data?.records?.house_letter?.[0]?.value_locale,
                house_nr_addition: res.data?.records?.house_number_addition?.[0]?.value_locale,
                postal_code: res.data?.records?.postal_code?.[0]?.value_locale,
            };

            if (addressFilled(address)) {
                setAddress(address);
                setAddressProfile(address);
            }
        });
    }, [profileService, addressFilled]);

    const updateProfileAddress = useCallback(
        (data: AddressType) => {
            profileService
                .update({
                    city: data.city,
                    street: data.street,
                    house_number: data.house_nr,
                    house_letter: data.house_letter,
                    house_number_addition: data.house_nr_addition,
                    postal_code: data.postal_code,
                })
                .then(() => {
                    fetchProfileAddress();
                    pushSuccess(translate('push.saved'));
                })
                .catch((err: ErrorResponse) => {
                    pushDanger(translate('push.error'), err?.data?.message || err?.data?.errors?.product_id?.[0]);
                });
        },
        [fetchProfileAddress, profileService, pushDanger, pushSuccess, translate],
    );

    const addEmail = useCallback(() => {
        navigateState(WebshopRoutes.IDENTITY_EMAILS);
        modal.close();
    }, [modal, navigateState]);

    const selectVoucher = useCallback(
        (voucher: VoucherType) => {
            setVoucher(voucher);

            if (voucher && voucher.amount_extra > 0) {
                setSteps((steps) => [...steps, STEP_EXTRA_PAYMENT]);
            }

            next();
        },
        [STEP_EXTRA_PAYMENT, next, setSteps],
    );

    const updateSteps = useCallback(() => {
        setSteps(
            [
                STEP_EMAIL_SETUP,
                STEP_SELECT_VOUCHER,
                STEP_FILL_DATA,
                product.reservation.address !== 'no' ? STEP_FILL_ADDRESS : null,
                product.reservation.note !== 'no' ? STEP_FILL_NOTES : null,
                STEP_CONFIRM_DATA,
                voucher && voucher.amount_extra > 0 ? STEP_EXTRA_PAYMENT : null,
            ].filter((step) => step !== null),
        );
    }, [
        STEP_CONFIRM_DATA,
        STEP_EMAIL_SETUP,
        STEP_EXTRA_PAYMENT,
        STEP_FILL_ADDRESS,
        STEP_FILL_DATA,
        STEP_FILL_NOTES,
        STEP_SELECT_VOUCHER,
        product?.reservation?.address,
        product?.reservation?.note,
        voucher,
    ]);

    const transValues = useMemo(() => {
        const reservationExpireDate = getUnixTime(addDays(startOfDay(new Date()), 14));

        const dates = [product.expire_at, fund.end_at, ...vouchers.map((v) => v.query_product?.reservable_expire_at)];

        const closestDate = Math.min(
            reservationExpireDate,
            ...dates.filter(Boolean).map((date) => getUnixTime(dateParse(date))),
        );

        const daysToCancel = differenceInDays(closestDate * 1000, startOfDay(new Date()));

        return {
            days_to_cancel: daysToCancel,
            product_name: product.name,
            product_price: vouchers[0].query_product.price_user,
            provider_name: product.organization.name,
            fund_name: vouchers[0].fund.name,
            fund: vouchers[0].fund.name,
        };
    }, [fund.end_at, product.expire_at, product.name, product.organization.name, vouchers]);

    const makeControlForCustomField = useCallback(
        (field: Field) => {
            const fieldKey = String(field.key);
            const customFieldValue = form.values.custom_fields?.[fieldKey];

            const control = (
                <Fragment>
                    {field.type === 'text' && (
                        <input
                            className="form-control"
                            type="text"
                            value={customFieldValue ?? ''}
                            onChange={(e) => {
                                form.values.custom_fields = form.values.custom_fields || {};
                                form.values.custom_fields[fieldKey] = e.target.value;
                                form.update({ ...form.values });
                            }}
                            data-dusk={field.dusk}
                        />
                    )}
                    {field.type === 'number' && (
                        <input
                            className="form-control"
                            type="number"
                            pattern="[0-9]+"
                            max={999999999999999}
                            value={customFieldValue ?? ''}
                            onChange={(e) => {
                                form.values.custom_fields = form.values.custom_fields || {};
                                form.values.custom_fields[fieldKey] = e.target.value;
                                form.update({ ...form.values });
                            }}
                            data-dusk={field.dusk}
                        />
                    )}
                    {field.type === 'boolean' && (
                        <SelectControl
                            propKey={'key'}
                            value={customFieldValue ? String(customFieldValue) : null}
                            onChange={(value: string) => {
                                form.values.custom_fields = form.values.custom_fields || {};
                                form.values.custom_fields[fieldKey] = value;
                                form.update({ ...form.values });
                            }}
                            dusk={field.dusk}
                            options={customFieldBooleanOptions}
                        />
                    )}
                </Fragment>
            );

            return field.description ? (
                <FormGroupInfo info={field.description} duskPrefix={field.dusk}>
                    {control}
                </FormGroupInfo>
            ) : (
                control
            );
        },
        [customFieldBooleanOptions, form],
    );

    useEffect(() => {
        if (authIdentity.profile) {
            fetchProfileAddress();
        }
    }, [authIdentity.profile, fetchProfileAddress]);

    useEffect(() => {
        updateSteps();
    }, [updateSteps]);

    useEffect(() => {
        setCustomFieldFiles({});
        mapFields(
            product?.reservation?.fields?.map((field) => ({
                label: field.label,
                placeholder: field.label,
                description: field.description,
                custom: true,
                required: field.required,
                key: field.id,
                dusk: `customField${field.id}`,
                type: field.type,
                fullWidth: field.type === 'file',
            })) || [],
        );
    }, [mapFields, product?.reservation?.fields]);

    return (
        <div
            className={classNames('modal', 'modal-product-reserve', 'modal-animated', {
                'modal-loaded': !modal.loading,
            })}
            data-dusk={'modalProductReserve'}
            role="dialog">
            <div
                className="modal-backdrop"
                onClick={modal.close}
                aria-label={translate('modal_reserve_product.close')}
                role="button"
            />

            {step == STEP_EMAIL_SETUP && (
                <div className="modal-window">
                    <div
                        className="modal-close mdi mdi-close"
                        tabIndex={0}
                        onKeyDown={clickOnKeyEnter}
                        onClick={modal.close}
                        aria-label={translate('modal_reserve_product.close')}
                        role="button"
                    />
                    <div className="modal-header">
                        <h2 className="modal-header-title">{translate('modal_reserve_product.email_setup_title')}</h2>
                    </div>
                    <div className="modal-body">
                        <div className="modal-section">
                            <div className="modal-section-icon modal-section-icon-primary">
                                <div className="mdi mdi-email-outline" />
                            </div>
                            <h2 className="modal-section-title">
                                {translate('modal_reserve_product.email_setup_title')}
                            </h2>
                            <div className="modal-section-description">
                                {translate('modal_reserve_product.email_setup_description')}
                            </div>
                            <div className="modal-section-space" />
                            <div className="modal-section-space" />
                            <div className="flex flex-grow flex-center">
                                <button className="button button-primary button-sm" onClick={addEmail} role="link">
                                    <em className="mdi mdi-open-in-new icon-start" />
                                    {translate('modal_reserve_product.add_email')}
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer flex-gap-lg">
                        <div className="flex flex-grow">
                            <button className="button button-light button-sm" type="button" onClick={modal.close}>
                                {translate('modal_reserve_product.cancel')}
                            </button>
                        </div>
                        <div className="flex">
                            <button
                                className="button button-light button-sm"
                                data-dusk="reserveSkipEmailStep"
                                type="button"
                                onClick={() => setStep(STEP_SELECT_VOUCHER)}>
                                {translate('modal_reserve_product.skip')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {step == STEP_SELECT_VOUCHER && (
                <div className="modal-window">
                    <div
                        className="modal-close mdi mdi-close"
                        onClick={() => modal.close()}
                        tabIndex={0}
                        onKeyDown={clickOnKeyEnter}
                        aria-label={translate('modal_reserve_product.close')}
                        role="button"
                        data-dusk="closeModalButton"
                    />

                    <div className="modal-header">
                        <h2 className="modal-header-title">{translate('modal_reserve_product.header.title')}</h2>
                    </div>
                    <div className="modal-body">
                        <div className="modal-section">
                            <h2 className="modal-section-title">
                                {translate(
                                    fund.payment_source === 'external'
                                        ? 'product_payment.choose_voucher'
                                        : 'modal_reserve_product.choose_credit',
                                )}
                            </h2>

                            <TranslateHtml
                                className="modal-section-description"
                                i18n={`modal_reserve_product.description_${appConfigs?.communication_type}`}
                                values={transValues}
                            />

                            {transValues.days_to_cancel > 0 && (
                                <TranslateHtml
                                    className="modal-section-description"
                                    i18n={`modal_reserve_product.description_${appConfigs?.communication_type}_time`}
                                    values={transValues}
                                />
                            )}

                            <BlockProgressSteps step={step} steps={steps} finalStep={STEP_RESERVATION_FINISHED} />
                        </div>

                        {checkoutNotice && <div className="modal-section">{checkoutNotice}</div>}

                        {fund.external_payment_required && (
                            <div className="modal-section">
                                <BlockInfoBox>{translate('product_payment.description')}</BlockInfoBox>
                            </div>
                        )}

                        <div className="modal-section">
                            <div
                                className={classNames(
                                    'block',
                                    'block-vouchers',
                                    'block-vouchers-padding',
                                    vouchersList.length === 1 && 'block-vouchers-compact',
                                )}>
                                {vouchersList?.map((voucher) => (
                                    <div
                                        key={voucher.id}
                                        className="voucher-item voucher-item-compact voucher-item-static">
                                        <div className="voucher-image">
                                            <img
                                                src={
                                                    voucher?.fund?.logo?.sizes?.thumbnail ||
                                                    voucher?.fund?.organization?.logo?.sizes?.thumbnail ||
                                                    assetUrl('/assets/img/placeholders/fund-thumbnail.png')
                                                }
                                                alt={translate('modal_reserve_product.voucher_image_alt')}
                                            />
                                        </div>
                                        <div className="voucher-details">
                                            <div className="voucher-base-information">
                                                <div className="voucher-information flex-grow">
                                                    <h3 className="voucher-name">{voucher.fund.name}</h3>
                                                    <div className="voucher-organization">
                                                        {voucher?.records_title && (
                                                            <span>{voucher?.records_title}</span>
                                                        )}
                                                        {voucher?.records_title && <span className="text-separator" />}
                                                        <span>{voucher?.fund?.organization?.name}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {voucher.records?.length > 0 && (
                                                <div className="voucher-records hidden-xs hidden-sm">
                                                    <BlockVoucherRecords
                                                        voucher={voucher}
                                                        compact={true}
                                                        toggle={true}
                                                    />
                                                </div>
                                            )}

                                            <div className="voucher-amounts">
                                                <div className="voucher-amount">
                                                    {!voucher?.fund?.hide_voucher_amount && (
                                                        <div className="voucher-value" data-dusk="voucherAmount">
                                                            {voucher?.amount_locale}
                                                        </div>
                                                    )}
                                                    <div className="voucher-value-date">
                                                        {voucher?.expire_at_locale}
                                                    </div>
                                                </div>

                                                {voucher.amount_extra > 0 && (
                                                    <div className="voucher-extra-payment">
                                                        <div className="voucher-extra-payment-value">
                                                            {currencyFormat(voucher.amount_extra)}
                                                        </div>
                                                        <div className="voucher-extra-payment-description">
                                                            {translate(
                                                                'modal_reserve_product.extra_payment_description',
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {vouchersList.length > 1 && (
                                            <div className="voucher-overview">
                                                <button
                                                    className="button button-primary button-sm"
                                                    onClick={() => selectVoucher(voucher)}>
                                                    {translate(
                                                        fund.payment_source === 'external'
                                                            ? 'product_payment.choose_voucher'
                                                            : 'modal_reserve_product.choose_credit',
                                                    )}
                                                </button>
                                            </div>
                                        )}

                                        {voucher.records?.length > 0 && (
                                            <div className="voucher-records hidden-md hidden-lg">
                                                <BlockVoucherRecords voucher={voucher} compact={true} toggle={true} />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {vouchersNeedExtraPayment > 0 && (
                                <BlockWarning>
                                    {translate(
                                        vouchersNeedExtraPayment > 1
                                            ? 'modal_reserve_product.multiple_vouchers_warning'
                                            : 'modal_reserve_product.single_voucher_warning',
                                    )}
                                </BlockWarning>
                            )}
                        </div>
                    </div>
                    <div className="modal-footer flex-gap-lg">
                        <div
                            className={classNames('flex', 'flex-grow', {
                                'flex-center': vouchers.length > 1,
                            })}>
                            <button className="button button-light button-sm" onClick={modal.close}>
                                {translate('modal.buttons.cancel')}
                            </button>
                        </div>

                        {vouchers?.length === 1 && (
                            <div className="flex">
                                <div className="button-group">
                                    {!hasEmail && (
                                        <button className="button button-light button-sm" type="button" onClick={back}>
                                            {translate('modal_reserve_product.buttons.back')}
                                        </button>
                                    )}
                                    <button
                                        className="button button-primary button-sm"
                                        data-dusk="btnSelectVoucher"
                                        onClick={() => selectVoucher(vouchersList[0])}>
                                        {translate('modal_reserve_product.buttons.next')}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {step == STEP_FILL_DATA && (
                <form
                    className="modal-window form form-compact"
                    onSubmit={(e) => {
                        e?.preventDefault();
                        validateFields(false);
                    }}
                    data-dusk="productReserveForm">
                    <div
                        className="modal-close mdi mdi-close"
                        onClick={modal.close}
                        onKeyDown={clickOnKeyEnter}
                        tabIndex={0}
                        id="close"
                        aria-label={translate('modal_reserve_product.close')}
                        role="button"
                    />
                    <div className="modal-header">
                        <h2 className="modal-header-title">{translate('modal_reserve_product.header.title')}</h2>
                    </div>
                    <div className="modal-body">
                        <div className="modal-section">
                            <h2 className="modal-section-title">
                                {translate('modal_reserve_product.fill_notes.header.title')}
                            </h2>
                            <TranslateHtml
                                className="modal-section-description"
                                i18n="modal_reserve_product.fill_notes.header.subtitle"
                                values={{ provider_name: provider.name }}
                            />
                            <BlockProgressSteps step={step} steps={steps} finalStep={STEP_RESERVATION_FINISHED} />
                        </div>

                        <div className="modal-section">
                            <div className="row">
                                <div className="col col-lg-6 col-xs-12 form-group form-group-margin">
                                    <label className="form-label" htmlFor="reservation_modal_first_name">
                                        {translate('modal_reserve_product.fill_notes.labels.first_name')}
                                    </label>
                                    <input
                                        className="form-control"
                                        id="reservation_modal_first_name"
                                        type="text"
                                        value={form.values.first_name ?? ''}
                                        onChange={(e) => form.update({ first_name: e.target.value })}
                                        data-dusk="productReserveFormFirstName"
                                        autoComplete="given-name"
                                        aria-label={translate('modal_reserve_product.fill_notes.first_name')}
                                    />
                                    <FormError error={form.errors.first_name} />
                                </div>
                                <div className="col col-lg-6 col-xs-12 form-group form-group-margin">
                                    <label className="form-label" htmlFor="reservation_modal_last_name">
                                        {translate('modal_reserve_product.fill_notes.labels.last_name')}
                                    </label>
                                    <input
                                        className="form-control"
                                        id="reservation_modal_last_name"
                                        type="text"
                                        value={form.values.last_name ?? ''}
                                        onChange={(e) => form.update({ last_name: e.target.value })}
                                        data-dusk="productReserveFormLastName"
                                        autoComplete="family-name"
                                        aria-label={translate('modal_reserve_product.fill_notes.last_name')}
                                    />
                                    <FormError error={form.errors.last_name} />
                                </div>
                                <FormError error={form.errors.notes} />
                            </div>

                            <div className="row">
                                {fields?.map((field, index) => {
                                    const fieldKey = String(field.key);
                                    const fieldFiles = customFieldFiles?.[fieldKey] || [];

                                    return (
                                        <div
                                            key={index}
                                            className={classNames(
                                                'col',
                                                'col-xs-12',
                                                'form-group',
                                                'form-group-margin',
                                                {
                                                    'col-lg-12':
                                                        (field.custom && field.type === 'file') || field.fullWidth,
                                                    'col-lg-6':
                                                        !(field.custom && field.type === 'file') && !field.fullWidth,
                                                },
                                            )}>
                                            {field.custom && field.type === 'file' ? null : (
                                                <label className="form-label" htmlFor={fieldKey}>
                                                    {field.label}
                                                </label>
                                            )}

                                            {field.custom && field.type === 'file' ? (
                                                <div className="flex flex-vertical flex-gap-sm" data-dusk={field.dusk}>
                                                    <div className="flex flex-vertical">
                                                        <div className="modal-section-description text-left text-strong">
                                                            {field.label}
                                                        </div>
                                                        {field.description && (
                                                            <div className="modal-section-description text-left">
                                                                {field.description}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <FileUploader
                                                        type="product_reservation_custom_field"
                                                        files={fieldFiles}
                                                        template="inline"
                                                        cropMedia={false}
                                                        allowMultiple={true}
                                                        maxFiles={5}
                                                        hideDownloadButton={true}
                                                        hideInlineTitle={true}
                                                        onFilesChange={({ files }) => {
                                                            form.values.custom_fields = form.values.custom_fields || {};
                                                            form.values.custom_fields[fieldKey] = files.map(
                                                                (file) => file.uid,
                                                            );

                                                            setCustomFieldFiles((current) => ({
                                                                ...current,
                                                                [fieldKey]: files || [],
                                                            }));
                                                            form.update({ ...form.values });
                                                        }}
                                                        isRequired={field.required}
                                                    />
                                                </div>
                                            ) : field.custom ? (
                                                makeControlForCustomField(field)
                                            ) : null}

                                            {!field.custom && ['text', 'number'].includes(field.type) && (
                                                <input
                                                    className="form-control"
                                                    id={fieldKey}
                                                    type={field.type}
                                                    value={form.values[fieldKey] ?? ''}
                                                    onChange={(e) => {
                                                        form.update({ [fieldKey]: e.target.value });
                                                    }}
                                                    data-dusk={field.dusk}
                                                />
                                            )}

                                            {!field.custom && field.type === 'date' && (
                                                <div data-dusk={field.dusk}>
                                                    <DatePickerControl
                                                        value={dateParse(form.values[fieldKey])}
                                                        dateMax={dateMinLimit}
                                                        onChange={(date: Date) => {
                                                            form.update({ [fieldKey]: dateFormat(date) });
                                                        }}
                                                    />
                                                </div>
                                            )}

                                            {field.custom ? (
                                                <FormError error={form.errors[`custom_fields.${fieldKey}`]} />
                                            ) : (
                                                <FormError error={form.errors[`${fieldKey}`]} />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <div className="flex hide-sm">
                            <button className="button button-light button-sm" type="button" onClick={modal.close}>
                                {translate('modal_reserve_product.buttons.cancel')}
                            </button>
                        </div>

                        <div className="flex flex-grow flex-end">
                            <button className="button button-light button-sm" type="button" onClick={back}>
                                {translate('modal_reserve_product.buttons.back')}
                            </button>
                            <button className="button button-primary button-sm" type="submit" data-dusk="btnSubmit">
                                {translate('modal_reserve_product.buttons.next')}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {step == STEP_FILL_ADDRESS && (
                <form
                    className="modal-window form form-compact"
                    onSubmit={(e) => {
                        e?.preventDefault();
                        setSkipAddress(false);

                        const validateAndNext = () => {
                            validateAddress(address)
                                ?.then(next)
                                ?.catch((err: ResponseError) => onError(err, true));
                        };

                        const isAddressFilled = addressFilled(address);

                        if (!authIdentity.profile) {
                            if (isEditingAddress) {
                                formSubmitAddressRef.current();
                                return;
                            }

                            if (reservationAddressOptional && !isAddressFilled) {
                                next();
                                return;
                            }

                            validateAndNext();
                            return;
                        }

                        if (isAddressFilled || !reservationAddressOptional) {
                            validateAndNext();
                            return;
                        }

                        next();
                    }}
                    data-dusk="productReserveAddress">
                    <div
                        className="modal-close mdi mdi-close"
                        tabIndex={0}
                        onClick={modal.close}
                        onKeyDown={clickOnKeyEnter}
                        id="close"
                        aria-label={translate('modal_reserve_product.close')}
                        role="button"
                    />
                    <div className="modal-header">
                        <h2 className="modal-header-title">{translate('modal_reserve_product.header.title')}</h2>
                    </div>
                    <div className="modal-body">
                        <div className="modal-section">
                            <h2 className="modal-section-title">
                                {translate('modal_reserve_product.fill_notes.header.title')}
                            </h2>
                            <TranslateHtml
                                className="modal-section-description"
                                i18n="modal_reserve_product.fill_notes.header.subtitle"
                                values={{ provider_name: provider.name }}
                            />
                            <BlockProgressSteps step={step} steps={steps} finalStep={STEP_RESERVATION_FINISHED} />
                        </div>
                        <div className="modal-section">
                            <BlockReservationAddress
                                address={address}
                                addressProfile={addressProfile}
                                product={product}
                                setIsEditingAddress={setIsEditingAddress}
                                formSubmitAddressRef={formSubmitAddressRef}
                                onAddressSubmit={(save, values) => {
                                    const isAddressFilled = addressFilled(values);

                                    setAddress(isAddressFilled ? values : null);

                                    if (save && authIdentity.profile) {
                                        updateProfileAddress(values);
                                    }

                                    if (!authIdentity.profile && reservationAddressOptional && !isAddressFilled) {
                                        next();
                                    }
                                }}
                            />
                        </div>
                    </div>
                    <div className="modal-footer">
                        <div className="flex hide-sm">
                            <button className="button button-light button-sm" type="button" onClick={modal.close}>
                                {translate('modal_reserve_product.buttons.cancel')}
                            </button>
                        </div>
                        <div className="flex flex-grow flex-end">
                            <button className="button button-light button-sm" type="button" onClick={back}>
                                {translate('modal_reserve_product.buttons.back')}
                            </button>
                            {addressFilled(address) && reservationAddressOptional && (
                                <button
                                    className="button button-primary-outline button-sm"
                                    type="button"
                                    data-dusk="btnSkip"
                                    onClick={() => {
                                        setSkipAddress(true);
                                        next();
                                    }}>
                                    {translate('modal_reserve_product.buttons.skip')}
                                </button>
                            )}
                            <button
                                className="button button-primary button-sm"
                                type="submit"
                                disabled={
                                    authIdentity.profile &&
                                    ((!addressFilled(address) && !reservationAddressOptional) ||
                                        (isEditingAddress && addressFilled(address)))
                                }
                                data-dusk="btnSubmit">
                                {translate('modal_reserve_product.buttons.next')}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {step == STEP_FILL_NOTES && (
                <form
                    className="modal-window form"
                    onSubmit={(e) => {
                        e?.preventDefault();
                        validateFields();
                    }}
                    data-dusk="productReserveNotes">
                    <div
                        className="modal-close mdi mdi-close"
                        onClick={modal.close}
                        onKeyDown={clickOnKeyEnter}
                        tabIndex={0}
                        id="close"
                        aria-label={translate('modal_reserve_product.close')}
                        role="button"
                    />
                    <div className="modal-header">
                        <h2 className="modal-header-title">{translate('modal_reserve_product.header.title')}</h2>
                    </div>
                    <div className="modal-body">
                        <div className="modal-section">
                            <h2 className="modal-section-title">
                                {translate('modal_reserve_product.fill_notes.header.title')}
                            </h2>
                            <TranslateHtml
                                className="modal-section-description"
                                i18n={'modal_reserve_product.fill_notes.header.subtitle'}
                                values={{ provider_name: provider.name }}
                            />
                            <BlockProgressSteps step={step} steps={steps} finalStep={STEP_RESERVATION_FINISHED} />
                        </div>
                        <div className="modal-section">
                            <div className="form-group">
                                <label className="form-label" htmlFor="reservation_modal_user_note">
                                    {translate(
                                        product.reservation.note == 'optional'
                                            ? 'modal_reserve_product.fill_notes.labels.notes_optional'
                                            : 'modal_reserve_product.fill_notes.labels.notes',
                                    )}
                                </label>
                                <textarea
                                    className="form-control"
                                    id="reservation_modal_user_note"
                                    value={form.values.user_note ?? ''}
                                    onChange={(e) => form.update({ user_note: e.target.value })}
                                    data-dusk="productReserveFormNote"
                                />
                                <div className="form-hint">
                                    {translate('modal_reserve_product.fill_notes.max_characters')}
                                </div>
                                <FormError error={form.errors.user_note} />
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <div className="flex hide-sm">
                            <button className="button button-light button-sm" type="button" onClick={modal.close}>
                                {translate('modal_reserve_product.buttons.cancel')}
                            </button>
                        </div>
                        <div className="flex flex-grow flex-end">
                            <button className="button button-light button-sm" type="button" onClick={back}>
                                {translate('modal_reserve_product.buttons.back')}
                            </button>
                            <button className="button button-primary button-sm" type="submit" data-dusk="btnSubmit">
                                {translate('modal_reserve_product.buttons.next')}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {step == STEP_CONFIRM_DATA && (
                <div className="modal-window">
                    <div
                        className="modal-close mdi mdi-close"
                        tabIndex={0}
                        onClick={modal.close}
                        onKeyDown={clickOnKeyEnter}
                        aria-label={translate('modal_reserve_product.close')}
                        role="button"
                    />
                    <div className="modal-header">
                        <h2 className="modal-header-title">{translate('modal_reserve_product.header.title')}</h2>
                    </div>
                    <div className="modal-body" data-dusk="productReserveConfirmDetails">
                        <div className="modal-section">
                            <h2 className="modal-section-title">
                                {translate('modal_reserve_product.confirm_notes.header.title')}
                            </h2>
                            <TranslateHtml
                                className="modal-section-description"
                                i18n="modal_reserve_product.confirm_notes.modal_section.title"
                            />
                            <BlockProgressSteps step={step} steps={steps} finalStep={STEP_RESERVATION_FINISHED} />
                        </div>

                        <div className="modal-section reservation-overview">
                            {checkoutNotice}

                            {fund.external_payment_required && (
                                <BlockInfoBox className="block-info-box-primary">
                                    <TranslateHtml
                                        i18n="product_payment.confirm_amount"
                                        values={{ amount: fund.user_price.value }}
                                    />
                                </BlockInfoBox>
                            )}

                            <div className="overview-list">
                                <div className="overview-item">
                                    <div className="overview-item-label">
                                        {translate('modal_reserve_product.confirm_notes.labels.first_name')}
                                    </div>
                                    <div className="overview-item-value">{form.values.first_name || '-'}</div>
                                </div>
                                <div className="overview-item">
                                    <div className="overview-item-label">
                                        {translate('modal_reserve_product.confirm_notes.labels.last_name')}
                                    </div>
                                    <div className="overview-item-value">{form.values.last_name || '-'}</div>
                                </div>

                                {fields?.map((field) => {
                                    const fieldKey = String(field.key);
                                    const customFieldValue = form.values.custom_fields?.[fieldKey];
                                    const customFieldFile = customFieldFiles?.[fieldKey] || [];

                                    return (
                                        <div
                                            key={field.key}
                                            className={classNames('overview-item', {
                                                'overview-item-full': field.type === 'file' && field.custom,
                                            })}>
                                            {!field.custom ? (
                                                <Fragment>
                                                    <div className="overview-item-label">
                                                        {translate(
                                                            `modal_reserve_product.confirm_notes.labels.${field.key}`,
                                                        )}
                                                    </div>
                                                    <div
                                                        data-dusk={`overviewValueCustomField${field.key}`}
                                                        className={classNames(
                                                            'overview-item-value',
                                                            !form.values[fieldKey] && 'overview-item-value-empty',
                                                        )}>
                                                        {field.type === 'date'
                                                            ? dateFormat(
                                                                  dateParse(form.values[fieldKey]),
                                                                  'dd-MM-yyyy',
                                                              ) || emptyText
                                                            : form.values[fieldKey] || emptyText}
                                                    </div>
                                                </Fragment>
                                            ) : (
                                                <Fragment>
                                                    <div className="overview-item-label">{field.label}</div>
                                                    <div
                                                        data-dusk={`overviewValueCustomField${field.key}`}
                                                        className={classNames(
                                                            'overview-item-value',
                                                            !customFieldValue && 'overview-item-value-empty',
                                                        )}>
                                                        {field.type === 'file' && customFieldFile.length ? (
                                                            <FileUploader
                                                                type="product_reservation_custom_field"
                                                                files={customFieldFile}
                                                                template="compact"
                                                                readOnly={true}
                                                                hideDownloadButton={true}
                                                            />
                                                        ) : field.type === 'file' ? (
                                                            emptyText
                                                        ) : (
                                                            customFieldValue || emptyText
                                                        )}
                                                    </div>
                                                </Fragment>
                                            )}
                                        </div>
                                    );
                                })}

                                {product?.reservation?.address !== 'no' && (
                                    <div className="overview-item">
                                        <div className="overview-item-label">
                                            {translate('modal_reserve_product.confirm_notes.labels.street')}
                                        </div>
                                        <div
                                            data-dusk="overviewValueStreet"
                                            className={classNames(
                                                `overview-item-value`,
                                                (!address?.street || skipAddress) && 'overview-item-value-empty',
                                            )}>
                                            {(!skipAddress && address?.street) || emptyText}
                                        </div>
                                    </div>
                                )}

                                {product.reservation.address !== 'no' && (
                                    <div className="overview-item">
                                        <div className="overview-item-label">
                                            {translate('modal_reserve_product.confirm_notes.labels.house_nr')}
                                        </div>
                                        <div
                                            data-dusk="overviewValueHouseNr"
                                            className={classNames(
                                                `overview-item-value`,
                                                (!address?.house_nr || skipAddress) && 'overview-item-value-empty',
                                            )}>
                                            {(!skipAddress && address?.house_nr) || emptyText}
                                        </div>
                                    </div>
                                )}

                                {product.reservation.address !== 'no' && (
                                    <div className="overview-item">
                                        <div className="overview-item-label">
                                            {translate('modal_reserve_product.confirm_notes.labels.house_letter')}
                                        </div>
                                        <div
                                            data-dusk="overviewValueHouseLetter"
                                            className={classNames(
                                                `overview-item-value`,
                                                (!address?.house_letter || skipAddress) && 'overview-item-value-empty',
                                            )}>
                                            {(!skipAddress && address?.house_letter) || emptyText}
                                        </div>
                                    </div>
                                )}

                                {product.reservation.address !== 'no' && (
                                    <div className="overview-item">
                                        <div className="overview-item-label">
                                            {translate('modal_reserve_product.confirm_notes.labels.house_nr_addition')}
                                        </div>
                                        <div
                                            data-dusk="overviewValueHouseNrAddition"
                                            className={classNames(
                                                `overview-item-value`,
                                                (!address?.house_nr_addition || skipAddress) &&
                                                    'overview-item-value-empty',
                                            )}>
                                            {(!skipAddress && address?.house_nr_addition) || emptyText}
                                        </div>
                                    </div>
                                )}

                                {product.reservation.address !== 'no' && (
                                    <div className="overview-item">
                                        <div className="overview-item-label">
                                            {translate('modal_reserve_product.confirm_notes.labels.postal_code')}
                                        </div>
                                        <div
                                            data-dusk="overviewValuePostalCode"
                                            className={classNames(
                                                `overview-item-value`,
                                                (!address?.postal_code || skipAddress) && 'overview-item-value-empty',
                                            )}>
                                            {(!skipAddress && address?.postal_code) || emptyText}
                                        </div>
                                    </div>
                                )}

                                {product.reservation.address !== 'no' && (
                                    <div className="overview-item">
                                        <div className="overview-item-label">
                                            {translate('modal_reserve_product.confirm_notes.labels.city')}
                                        </div>
                                        <div
                                            data-dusk="overviewValueCity"
                                            className={classNames(
                                                `overview-item-value`,
                                                (!address?.city || skipAddress) && 'overview-item-value-empty',
                                            )}>
                                            {(!skipAddress && address?.city) || emptyText}
                                        </div>
                                    </div>
                                )}

                                {form.values.user_note && (
                                    <div className="overview-item overview-item-full">
                                        <div className="overview-item-label">
                                            {translate('modal_reserve_product.confirm_notes.labels.notes')}
                                        </div>
                                        <div className="overview-item-value">{form.values.user_note || emptyText}</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <div className="flex hide-sm">
                            <button className="button button-light button-sm" type="button" onClick={modal.close}>
                                {translate('modal_reserve_product.buttons.cancel')}
                            </button>
                        </div>
                        <div className="flex flex-grow flex-end">
                            <button className="button button-light button-sm" type="button" onClick={back}>
                                {translate('modal_reserve_product.buttons.back')}
                            </button>
                            <button
                                className="button button-primary button-sm"
                                type="button"
                                onClick={goToFinishStep}
                                data-dusk="btnConfirmSubmit">
                                {translate('modal_reserve_product.confirm_notes.buttons.submit')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {step == STEP_RESERVATION_FINISHED && (
                <div className="modal-window" data-dusk="productReserveSuccess">
                    <div
                        className="modal-close mdi mdi-close"
                        tabIndex={0}
                        onClick={modal.close}
                        onKeyDown={clickOnKeyEnter}
                        aria-label={translate('modal_reserve_product.close')}
                        role="button"
                    />
                    <div className="modal-header">
                        <h2 className="modal-header-title">{translate('modal_reserve_product.header.title')}</h2>
                    </div>
                    <div className="modal-body">
                        <div className="modal-section text-center">
                            <div className="modal-section-icon modal-section-icon-success">
                                <div className="mdi mdi-check-circle-outline" />
                            </div>
                            <h2 className="modal-section-title">{translate('modal_reserve_product.success.title')}</h2>
                            <div className="modal-section-description">
                                {translate('modal_reserve_product.success.description')}
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button
                            className="button button-sm button-light"
                            onClick={finish}
                            role="button"
                            data-dusk="btnReservationFinish">
                            {translate('modal_reserve_product.success.close')}
                        </button>
                    </div>
                </div>
            )}

            {step == STEP_ERROR && (
                <div className="modal-window" data-dusk="productReserveDanger">
                    <div className="modal-header">
                        <h2 className="modal-header-title">{translate('modal_reserve_product.header.title')}</h2>
                    </div>
                    <div className="modal-body">
                        <div className="modal-section text-center">
                            <div className="modal-section-icon modal-section-icon-danger">
                                <div className="mdi mdi-check-circle-outline" />
                            </div>
                            <h2 className="modal-section-title">{translate('modal_reserve_product.error.title')}</h2>
                            <div className="modal-section-description">
                                {errorMessage || translate('modal_reserve_product.error.description')}
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button
                            className="button button-sm button-light"
                            onClick={modal.close}
                            role="button"
                            data-dusk="btnReservationFinish">
                            {translate('modal_reserve_product.error.close')}
                        </button>
                    </div>
                </div>
            )}

            {step == STEP_EXTRA_PAYMENT && (
                <div className="modal-window form" data-dusk="productReserveExtraPayment">
                    <div
                        className="modal-close mdi mdi-close"
                        tabIndex={0}
                        onKeyDown={clickOnKeyEnter}
                        onClick={modal.close}
                        id="close"
                        aria-label={translate('modal_reserve_product.close')}
                        role="button"
                    />
                    <div className="modal-header">
                        <h2 className="modal-header-title">
                            {translate('modal_product_reserve_extra_payment.header.title')}
                        </h2>
                    </div>
                    <div className="modal-body">
                        <div className="modal-section">
                            <TranslateHtml
                                className="modal-section-description"
                                i18n="modal_product_reserve_extra_payment.header.subtitle"
                            />
                            <BlockProgressSteps step={step} steps={steps} finalStep={STEP_RESERVATION_FINISHED} />
                        </div>
                        <div className="modal-section">
                            <div className="block block-vouchers block-vouchers-sm">
                                <div className="voucher-item voucher-item-compact voucher-item-static">
                                    <div className="voucher-image">
                                        <img
                                            src={
                                                voucher?.fund?.logo?.sizes?.thumbnail ||
                                                voucher?.fund?.organization?.logo?.sizes?.thumbnail ||
                                                assetUrl('/assets/img/placeholders/fund-thumbnail.png')
                                            }
                                            alt="voucher image"
                                        />
                                    </div>
                                    <div className="voucher-details">
                                        <div className="voucher-base-information">
                                            <div className="voucher-information flex-grow">
                                                <h3 className="voucher-name">{voucher.fund.name}</h3>
                                                <div className="voucher-organization">
                                                    {voucher.records_title && (
                                                        <span>{strLimit(voucher.records_title, 50)}</span>
                                                    )}

                                                    {voucher.records_title?.length > 30 && <br className="show-sm" />}
                                                    {voucher.records_title && <span className="text-separator" />}

                                                    <span>{strLimit(voucher.fund.organization.name, 20)}</span>

                                                    {voucher.fund.organization.name.length > 20 && (
                                                        <Tooltip text={voucher.fund.organization.name} />
                                                    )}
                                                </div>
                                            </div>
                                            <div className="voucher-amounts">
                                                {!voucher?.fund?.hide_voucher_amount && (
                                                    <div className="voucher-value">{voucher?.amount_locale}</div>
                                                )}
                                                <div className="voucher-value-date">{voucher.expire_at_locale}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="payment-details">
                                <div className="payment-amount">
                                    <div className="payment-key">
                                        {translate('modal_reserve_product.extra_payment.offer_cost')}
                                    </div>
                                    <div className="payment-value">
                                        {currencyFormat(Number(voucher.query_product.price_user))}
                                    </div>
                                </div>

                                {!voucher?.fund?.hide_voucher_amount && (
                                    <div className="payment-amount">
                                        <div className="payment-key">
                                            {translate('modal_reserve_product.extra_payment.remaining_credit')}
                                        </div>
                                        <div className="payment-value">{voucher.amount_locale}</div>
                                    </div>
                                )}

                                <div className="divider" />

                                <div className="payment-amount">
                                    <div className="payment-key">
                                        {translate('modal_reserve_product.extra_payment.extra_payment')}
                                    </div>
                                    <div className="payment-value bold">{currencyFormat(voucher.amount_extra)}</div>
                                </div>
                            </div>
                            <BlockWarning>
                                {translate('modal_reserve_product.extra_payment.external_link')}
                            </BlockWarning>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <div className="flex hide-sm">
                            <button className="button button-light button-sm" type="button" onClick={modal.close}>
                                {translate('modal_reserve_product.buttons.cancel')}
                            </button>
                        </div>
                        <div className="flex flex-grow flex-end">
                            <button
                                className="button button-light button-sm"
                                type="button"
                                disabled={submitting}
                                onClick={back}>
                                {translate('modal_reserve_product.buttons.back')}
                            </button>

                            {reservationId ? (
                                <button
                                    className="button button-primary button-sm"
                                    type="button"
                                    disabled={submitting}
                                    onClick={goToReservation}>
                                    {translate('modal_reserve_product.buttons.go_to_reservation')}
                                </button>
                            ) : (
                                <button
                                    className="button button-primary button-sm"
                                    type="button"
                                    disabled={submitting}
                                    onClick={confirmSubmit}
                                    data-dusk="btnConfirmSubmit">
                                    {submitting && <div className="mdi mdi-loading mdi-spin icon-start" />}
                                    {submitting
                                        ? translate('modal_reserve_product.buttons.processing')
                                        : translate('modal_reserve_product.buttons.submit')}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
