import React, { useCallback, useEffect, useMemo, useState, SubmitEvent } from 'react';
import Fund from '../../../props/models/Fund';
import { useFundRequestService } from '../../../services/FundRequestService';
import { ResponseError, ResponseErrorData } from '../../../../dashboard/props/ApiResponses';
import usePushSuccess from '../../../../dashboard/hooks/usePushSuccess';
import { useNavigateState, useStateParams } from '../../../modules/state_router/Router';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import { useDigiDService } from '../../../services/DigiDService';
import Voucher from '../../../../dashboard/props/models/Voucher';
import { useHelperService } from '../../../../dashboard/services/HelperService';
import FundsListItemModel from '../../../services/types/FundsListItemModel';
import { useVoucherService } from '../../../services/VoucherService';
import useAuthIdentity from '../../../hooks/useAuthIdentity';
import { useParams } from 'react-router';
import useAppConfigs from '../../../hooks/useAppConfigs';
import type FundRequest from '../../../../dashboard/props/models/FundRequest';
import RecordType from '../../../../dashboard/props/models/RecordType';
import { useRecordTypeService } from '../../../../dashboard/services/RecordTypeService';
import useAssetUrl from '../../../hooks/useAssetUrl';
import IconTimeout from '../../../../../assets/forus-webshop/resources/_webshop-common/assets/img/icon-timeout.svg';
import RecordTypeOption from '../../../../dashboard/props/models/RecordTypeOption';
import { useFundService } from '../../../services/FundService';
import File from '../../../../dashboard/props/models/File';
import FundRequestStepEmailSetup from './elements/steps/FundRequestStepEmailSetup';
import FundRequestStepCriteriaOverview from './elements/steps/FundRequestStepCriteriaOverview';
import FundRequestProgress from './elements/FundRequestProgress';
import FundRequestStepDone from './elements/steps/FundRequestStepDone';
import FundRequestValuesOverview from './elements/steps/FundRequestValuesOverview';
import FundRequestStepContactInformation from './elements/steps/FundRequestStepContactInformation';
import FundRequestStepConfirmCriteria from './elements/steps/FundRequestStepConfirmCriteria';
import FundRequestBsnWarning from './elements/FundRequestBsnWarning';
import BlockShowcase from '../../elements/block-showcase/BlockShowcase';
import useFetchAuthIdentity from '../../../hooks/useFetchAuthIdentity';
import useSetProgress from '../../../../dashboard/hooks/useSetProgress';
import BlockLoader from '../../elements/block-loader/BlockLoader';
import FundCriteriaStep from '../../../../dashboard/props/models/FundCriteriaStep';
import FundRequestStepCriteria from './elements/steps/FundRequestStepCriteria';
import getCriterionErrors from './helpers/getCriterionErrors';
import useShouldRequestRecord from './hooks/useShouldRequestRecord';
import FundCriterion from '../../../../dashboard/props/models/FundCriterion';
import { orderBy, sortBy } from 'lodash';
import FundRequestHelpBlock from './elements/FundRequestHelpBlock';
import FundRequestStepPhysicalCardRequestAddress from './elements/steps/FundRequestStepPhysicalCardRequestAddress';
import { WebshopRoutes } from '../../../modules/state_router/RouterBuilder';
import FundCriteriaGroup from '../../../../dashboard/props/models/FundCriteriaGroup';
import FundRequestPersonBsnApiWarning from './elements/FundRequestPersonBsnApiWarning';
import useFundApply from '../../../hooks/useFundApply';
import useStartDigId from '../../../hooks/useStartDigId';
import isFundDigIdAvailable from '../../../helpers/isFundDigIdAvailable';
import { isHouseholdBsnKey, normalizeBsn } from '../../../../dashboard/helpers/string';

export type LocalCriterion = FundCriterion & {
    input_value?: string;
    files_uid?: Array<string>;
    errors?: { [key: string]: string | string[] };
    files?: File[];
    is_checked?: boolean;
    title_default?: string;
    label?: string;
    control_type?: string;
    record_type_options?: { [key: string]: RecordTypeOption };
    requested?: boolean;
};

export type FundCriteriaStepLocal = FundCriteriaStep & {
    uid?: string;
    uploaderTemplate: 'inline' | 'default';
    criteria: Array<LocalCriterion>;
    groups: Array<FundCriteriaGroup & { criteria: Array<LocalCriterion> }>;
};

export type Prefills = {
    person: Array<{ record_type_key: string; value: string }>;
    partner?: Array<{ record_type_key: string; value: string }>;
    children?: Array<Array<{ record_type_key: string; value: string }>>;
    error?: { key: string; message: string };
};

export default function FundRequest() {
    const { id } = useParams();
    const appConfigs = useAppConfigs();
    const authIdentity = useAuthIdentity();

    const assetUrl = useAssetUrl();
    const translate = useTranslate();
    const pushSuccess = usePushSuccess();
    const navigateState = useNavigateState();
    const setProgress = useSetProgress();
    const fetchAuthIdentity = useFetchAuthIdentity();
    const startAuthentication = useStartDigId();

    const fundService = useFundService();
    const digIdService = useDigiDService();
    const helperService = useHelperService();
    const voucherService = useVoucherService();
    const recordTypeService = useRecordTypeService();
    const fundRequestService = useFundRequestService();

    const digidUseTvs = appConfigs?.digid_tvs;
    const { from } = useStateParams<{ from?: string }>();
    const [step, setStep] = useState<number>(null);
    const [submitInProgress, setSubmitInProgress] = useState(false);
    const [errorReason, setErrorReason] = useState<string>(null);
    const [finishError, setFinishError] = useState(false);
    const [autoSubmit, setAutoSubmit] = useState(false);
    const [autoSubmitted, setAutoSubmitted] = useState(false);

    const [digiExpired, setDigidExpired] = useState<boolean>(null);

    const [contactInformation, setContactInformation] = useState('');
    const [contactInformationError, setContactInformationError] = useState(null);

    const [address, setAddress] = useState<{
        street?: string;
        house_nr?: string;
        house_nr_addition?: string;
        postal_code?: string;
        city?: string;
    }>({});

    const [addressError, setAddressError] = useState(null);

    const [steps, setSteps] = useState([]);

    const [criteriaStepKeys, setCriteriaStepKeys] = useState([]);
    const [pendingCriteria, setPendingCriteria] = useState<Array<LocalCriterion>>([]);
    const [personPrefills, setPersonPrefills] = useState<Prefills>(null);

    const [fund, setFund] = useState<FundsListItemModel>(null);
    const [vouchers, setVouchers] = useState<Array<Voucher>>(null);
    const [recordTypes, setRecordTypes] = useState<Array<RecordType>>(null);
    const [fundRequests, setFundRequests] = useState<Array<FundRequest>>(null);
    const [personApiRecordsFetch, setPersonApiRecordsFetch] = useState(false);
    const [prefillsError, setPrefillsError] = useState<{ key: string; message: string }>(null);

    const bsnIsKnown = useMemo(() => !!authIdentity?.bsn, [authIdentity]);
    const emailSetupShow = useMemo(() => !authIdentity?.email, [authIdentity]);

    const digidAvailable = useMemo(() => {
        return isFundDigIdAvailable(appConfigs, fund?.organization?.tvs_configured);
    }, [appConfigs, fund?.organization?.tvs_configured]);

    const digidMandatory = useMemo(() => appConfigs?.digid_mandatory, [appConfigs]);

    const shouldAddContactInfo = useMemo(
        () => !authIdentity?.email && fund?.contact_info_enabled,
        [authIdentity, fund],
    );

    const shouldAddContactInfoRequired = useMemo(
        () => shouldAddContactInfo && fund?.contact_info_required,
        [fund?.contact_info_required, shouldAddContactInfo],
    );

    const recordTypesByKey = useMemo<{ [key: string]: RecordType }>(() => {
        return recordTypes?.reduce((acc, type) => ({ ...acc, [type.key]: type }), {});
    }, [recordTypes]);

    const hasDateDependency = useCallback(
        (criterion: FundCriterion) => {
            return criterion.rules?.some(
                (rule) => rule.compare_as_completed_years || recordTypesByKey?.[rule.record_type_key]?.type === 'date',
            );
        },
        [recordTypesByKey],
    );

    const usesHouseholdProfiles = fund?.allow_fund_request_household_profiles;

    const hasPersonBsnApi =
        !usesHouseholdProfiles &&
        bsnIsKnown &&
        fund?.allow_fund_request_prefill &&
        fund.organization.has_person_bsn_api;

    const confirmCriteriaOnly =
        !usesHouseholdProfiles &&
        fund?.auto_validation &&
        !fund.criteria.some((criterion) => criterion.record_type.type === 'date' || hasDateDependency(criterion));

    const shouldRequestRecord = useShouldRequestRecord(
        recordTypesByKey,
        pendingCriteria,
        fund?.effective_reference_date,
        usesHouseholdProfiles,
    );

    const criteriaSteps = useMemo<Array<FundCriteriaStepLocal>>(() => {
        if (!fund || !pendingCriteria || !recordTypesByKey) {
            return null;
        }

        const fundSteps = fund.criteria_steps.map((step) => step.id);
        const hasOrders = pendingCriteria.filter((item) => item.order !== null).length > 0;

        const prefillGuards = {
            children_same_address_nth: (p: Prefills) => p.children?.length,
            partner_same_address_nth: (p: Prefills) => p.partner?.length,
        };

        const customSteps = fund.criteria_steps.map(
            (step): FundCriteriaStepLocal => ({
                ...step,
                uid: `criteria_step_${step.id}`,
                uploaderTemplate: 'inline',
                groups: fund.criteria_groups
                    .map((group) => ({
                        ...group,
                        criteria: orderBy(
                            pendingCriteria
                                .filter((criterion) => criterion.fund_criteria_step_id == step.id)
                                .filter((criterion) => criterion.fund_criteria_group_id === group.id)
                                .map((criterion) => ({ ...criterion, requested: shouldRequestRecord(criterion) }))
                                .filter((item) => item.requested),
                            'order',
                        ),
                    }))
                    .filter((group) => group.criteria.length > 0),
                criteria: orderBy(
                    pendingCriteria
                        .filter((criterion) => criterion.fund_criteria_step_id == step.id)
                        .filter((criterion) => criterion.fund_criteria_group_id === null)
                        .filter((criterion) => {
                            if (criterion.fill_type !== 'prefill' || !personPrefills) {
                                return true;
                            }

                            const guard = prefillGuards[criterion.record_type_key];

                            return guard ? !!guard(personPrefills) : true;
                        })
                        .map((criterion) => ({ ...criterion, requested: shouldRequestRecord(criterion) })),
                    'order',
                ),
            }),
        );

        const stepLessCriteria = (hasOrders ? orderBy(pendingCriteria, 'order') : pendingCriteria)
            .filter((criterion) => {
                return !criterion.fund_criteria_step_id || !fundSteps.includes(criterion.fund_criteria_step_id);
            })
            .map(
                (criterion): FundCriteriaStepLocal => ({
                    uid: `criteria_step_default_${criterion.id}`,
                    title: criterion.title || `Bevestig uw ${recordTypesByKey?.[criterion?.record_type?.key]?.name}`,
                    order: 1000,
                    criteria: [{ ...criterion, requested: shouldRequestRecord(criterion) }],
                    uploaderTemplate: 'default',
                    groups: [],
                }),
            );

        const combinedSteps = [...customSteps, ...stepLessCriteria].filter(
            (step) =>
                step.criteria.filter((criterion) => criterion.requested).length > 0 ||
                step.groups
                    .map((group) => group.criteria.filter((criterion) => criterion.requested).length > 0)
                    .filter((group) => group).length > 0,
        );

        return sortBy(combinedSteps, 'order');
    }, [fund, pendingCriteria, personPrefills, recordTypesByKey, shouldRequestRecord]);

    const setStepByName = useCallback(
        (stepName: string) => {
            setStep(steps.indexOf(stepName));
        },
        [steps],
    );

    const nextStep = useCallback(() => {
        setStep((step) => Math.min(step + 1, steps.length - 1));
    }, [steps?.length]);

    const prevStep = useCallback(() => {
        setStep((step) => Math.max(step - 1, 0));
    }, []);

    const formDataBuild = useCallback(
        (criteria: Array<LocalCriterion>): object => {
            return {
                contact_information: contactInformation,
                ...(address && Object.keys(address).length > 0 ? { physical_card_request_address: address } : {}),
                records: criteria.map((criterion) => {
                    const { id, value, operator, input_value = '', files_uid = [] } = criterion;

                    if (isHouseholdBsnKey(criterion.record_type_key)) {
                        return { files: files_uid, value: normalizeBsn(input_value), fund_criterion_id: id };
                    }

                    const makeValue =
                        {
                            '*': () => value,
                            '=': () => value,
                            '>': () => parseInt(value) + 1,
                            '<': () => parseInt(value) - 1,
                            '>=': () => value,
                            '<=': () => value,
                        }[operator] || null;

                    return confirmCriteriaOnly
                        ? { files: [], value: makeValue ? makeValue() : null, fund_criterion_id: id }
                        : { files: files_uid, value: input_value, fund_criterion_id: id };
                }),
            };
        },
        [contactInformation, confirmCriteriaOnly, address],
    );

    const applyFund = useFundApply({
        onApplied: (voucher, fund) => {
            fetchAuthIdentity().then(() => {
                navigateState(WebshopRoutes.VOUCHER, { number: voucher.number });
                pushSuccess(
                    translate('push.success'),
                    translate('push.fund_activation.success', { fund_name: fund?.name }),
                );
            });
        },
        showSuccessPush: false,
    });

    const showHouseholdErrors = useCallback(
        (submitted: LocalCriterion[], errors: ResponseErrorData) => {
            const byId = getCriterionErrors(submitted, errors);
            const hasError = (item: LocalCriterion) => !!byId[item.id];

            const invalidStep = criteriaSteps.find(({ criteria, groups }) => {
                return (
                    criteria.some(hasError) ||
                    groups.some((group) => errors[`criteria_groups.${group.id}`] || group.criteria.some(hasError))
                );
            });

            if (!invalidStep) {
                return false;
            }

            for (const group of invalidStep.groups) {
                const messages = errors[`criteria_groups.${group.id}`];

                if (messages) {
                    const id = group.criteria[0].id;
                    byId[id] = { ...byId[id], group: messages };
                }
            }

            setPendingCriteria((items) => items.map((item) => ({ ...item, errors: byId[item.id] })));
            setStepByName(invalidStep.uid);

            return true;
        },
        [criteriaSteps, setStepByName],
    );

    const submitRequest = useCallback(() => {
        if (submitInProgress) {
            return;
        }

        setSubmitInProgress(true);

        const submitted = pendingCriteria.filter(shouldRequestRecord);

        fundRequestService
            .store(fund.id, formDataBuild(submitted))
            .then((res) => {
                const active_vouchers = res.data.data.active_vouchers;

                if (res.data.data.state === 'approved' && active_vouchers.length > 0) {
                    return active_vouchers.length > 1
                        ? navigateState(WebshopRoutes.VOUCHERS)
                        : navigateState(WebshopRoutes.VOUCHER, active_vouchers[0]);
                }

                if (!usesHouseholdProfiles && fund.auto_validation) {
                    return applyFund(fund);
                }

                setStepByName('done');
                setErrorReason('');
                setFinishError(false);
            })
            .catch((err: ResponseError) => {
                const errors = err.status === 422 ? err.data?.errors : null;

                setSubmitInProgress(false);
                setContactInformationError(errors?.contact_information);

                if (errors?.contact_information) {
                    return setStepByName('contact_information');
                }

                if (usesHouseholdProfiles && errors && showHouseholdErrors(submitted, errors)) {
                    return;
                }

                const reason =
                    usesHouseholdProfiles && (errors?.records?.[0] || errors?.criteria?.[0] || errors?.fund?.[0]);

                setFinishError(true);
                setErrorReason(reason || err.data?.message);
                setStepByName('done');
            });
    }, [
        applyFund,
        formDataBuild,
        fund,
        usesHouseholdProfiles,
        fundRequestService,
        pendingCriteria,
        setStepByName,
        showHouseholdErrors,
        submitInProgress,
        shouldRequestRecord,
        navigateState,
    ]);

    // Start digid sign-in
    const startBsnVerification = useCallback(async () => {
        if ((await fetchAuthIdentity())?.identity) {
            return startAuthentication(() => {
                return digIdService.startFundRequest(
                    fund.id,
                    digidUseTvs ? { transport: 'tvs', organization_id: fund.organization_id } : { transport: 'digid' },
                );
            });
        }
    }, [digIdService, digidUseTvs, fetchAuthIdentity, fund, startAuthentication]);

    const transformInvalidCriteria = useCallback(
        function (item: FundCriterion): LocalCriterion {
            const control_type = fundService.getCriterionControlType(item.record_type, item.operator);

            return {
                ...item,
                title_default: fundService.getCriterionTitle(item, translate),
                record_type_options: item.record_type?.options.reduce(
                    (list, option) => ({ ...list, [option.value]: option }),
                    {},
                ),
                files: [],
                label:
                    control_type === 'ui_control_checkbox'
                        ? item.label || translate('fund_request.sign_up.record_checkbox.default')
                        : '',
                input_value: fundService.getCriterionControlDefaultValue(item.record_type, item.operator),
                control_type,
            };
        },
        [fundService, translate],
    );

    const buildSteps = useCallback(() => {
        if (!fund || !criteriaSteps) {
            return null;
        }

        const hideOverview = confirmCriteriaOnly && !shouldAddContactInfo;
        const criteriaStepsList = criteriaSteps.map((step) => step.uid);
        const usesPhysicalCards = fund.fund_request_physical_card_enable && fund.fund_request_physical_card_type_id;

        const criteriaStepsKeys = [
            confirmCriteriaOnly ? 'confirm_criteria' : null,
            ...(confirmCriteriaOnly ? [] : criteriaStepsList),
            shouldAddContactInfo ? 'contact_information' : null,
            !usesHouseholdProfiles && usesPhysicalCards ? 'physical_card_request_address' : null,
            hideOverview ? null : 'application_overview',
        ].filter((step) => step);

        const steps = [
            emailSetupShow ? 'email_setup' : null,
            !confirmCriteriaOnly ? 'criteria' : null,
            ...criteriaStepsKeys.filter((step) => step),
            'done',
        ].filter((step) => step);

        setSteps(steps);
        setCriteriaStepKeys(criteriaStepsKeys);
    }, [emailSetupShow, fund, criteriaSteps, shouldAddContactInfo, confirmCriteriaOnly, usesHouseholdProfiles]);

    const getFirstActiveFundVoucher = useCallback((fund: Fund, vouchers: Array<Voucher>) => {
        return vouchers.find((voucher) => !voucher.expired && voucher.fund.id === fund.id);
    }, []);

    const goToActivationComponent = useCallback(() => {
        navigateState(WebshopRoutes.FUND_ACTIVATE, { id: fund.id });
    }, [fund?.id, navigateState]);

    const submitConfirmCriteria = useCallback(() => {
        if (steps.includes('contact_information')) {
            return setStepByName('contact_information');
        }

        submitRequest();
    }, [setStepByName, steps, submitRequest]);

    const submitContactInformation = useCallback(
        (e: SubmitEvent) => {
            e?.preventDefault();
            e?.stopPropagation();

            if (steps.includes('application_overview')) {
                return setStepByName('application_overview');
            }

            submitRequest();
        },
        [steps, submitRequest, setStepByName],
    );

    const fundRequestIsAvailable = useCallback(
        (fund: Fund) => {
            const requiresBsn = digidMandatory || fund.allow_fund_request_household_profiles;

            return fund.allow_fund_requests && (!requiresBsn || bsnIsKnown);
        },
        [bsnIsKnown, digidMandatory],
    );

    const fetchFund = useCallback(() => {
        setProgress(0);

        fundService
            .read(parseInt(id), { check_criteria: 1 })
            .then((res) => setFund(res.data.data))
            .finally(() => setProgress(100));
    }, [fundService, setProgress, id]);

    const fetchRecordTypes = useCallback(() => {
        setProgress(0);

        recordTypeService
            .list()
            .then((res) => setRecordTypes(res.data))
            .finally(() => setProgress(100));
    }, [recordTypeService, setProgress]);

    const fetchVouchers = useCallback(() => {
        if (!authIdentity || !fund) {
            setVouchers(null);
            return;
        }

        setProgress(0);

        voucherService
            .list()
            .then((res) => setVouchers(res.data.data))
            .finally(() => setProgress(100));
    }, [authIdentity, fund, voucherService, setProgress]);

    const fetchFundRequests = useCallback(() => {
        if (!authIdentity || !fund) {
            return setFundRequests(null);
        }

        setProgress(0);

        fundRequestService
            .index(fund.id)
            .then((res) => setFundRequests(res.data.data))
            .finally(() => setProgress(100));
    }, [authIdentity, fund, fundRequestService, setProgress]);

    const checkPersonBsnApiRecords = useCallback(() => {
        if (!hasPersonBsnApi || personApiRecordsFetch) {
            return;
        }

        setPersonApiRecordsFetch(true);

        fundService.getPersonPrefills(fund.id).then((res) => {
            if (res.data.error?.key) {
                setPrefillsError(res.data.error);
                return;
            }

            setPersonPrefills(res.data);

            setPendingCriteria((criteria) => {
                return [
                    ...criteria.map((criterion) => {
                        if (criterion.requested && criterion.fill_type === 'prefill') {
                            const prefillItem = res.data.person.filter(
                                (item) => item.record_type_key === criterion.record_type_key,
                            )[0];

                            return prefillItem ? { ...criterion, input_value: prefillItem.value } : criterion;
                        }

                        return criterion;
                    }),
                ];
            });
        });
    }, [hasPersonBsnApi, personApiRecordsFetch, fundService, fund]);

    useEffect(() => {
        fetchFund();
    }, [fetchFund]);

    useEffect(() => {
        fetchRecordTypes();
    }, [fetchRecordTypes]);

    useEffect(() => {
        fetchVouchers();
    }, [fetchVouchers]);

    useEffect(() => {
        fetchAuthIdentity().then();
    }, [fetchAuthIdentity]);

    useEffect(() => {
        fetchFundRequests();
    }, [fetchFundRequests]);

    useEffect(() => {
        buildSteps();
    }, [buildSteps]);

    useEffect(() => {
        if (steps?.length > 0 && step == null) {
            setStepByName(steps[0]);
        }
    }, [setStepByName, step, steps]);

    useEffect(() => {
        if (step !== null) {
            helperService.focusElement(document.querySelector('.block-sign_up'));
        }
    }, [helperService, step]);

    useEffect(() => {
        if (!fund || !vouchers || !fundRequests || !recordTypesByKey) {
            return;
        }

        // The user has to sign-in first
        const voucher = getFirstActiveFundVoucher(fund, vouchers);
        const pendingRequests = fundRequests.filter((request) => request.state === 'pending');
        const invalidCriteria = fund.criteria.filter((criterion) => !criterion.is_valid);

        const pendingCriteria = fund.criteria
            .filter((criterion) => !criterion.is_valid || !criterion.has_record || hasDateDependency(criterion))
            .map((criterion) => ({ ...criterion, requested: true }));

        // Voucher already received, go to the voucher
        if (voucher) {
            return navigateState(WebshopRoutes.VOUCHER, { number: voucher.number });
        }

        // Hot linking is not allowed
        if (from !== WebshopRoutes.FUND_ACTIVATE) {
            return navigateState(WebshopRoutes.FUND_ACTIVATE, { id: fund.id });
        }

        // The user is not authenticated and have to go back to sign-up page
        if (fund.auto_validation && !bsnIsKnown) {
            return navigateState(WebshopRoutes.START);
        }

        // Fund requests enabled and user has all meet the requirements
        if (!fundRequestIsAvailable(fund)) {
            return goToActivationComponent();
        }

        if (fund.household_unavailable || fund.taken_by_partner || pendingRequests?.length > 0) {
            return goToActivationComponent();
        }

        // All the criteria are meet, request the voucher
        if (!usesHouseholdProfiles && invalidCriteria.length === 0) {
            return goToActivationComponent();
        }

        setPendingCriteria(pendingCriteria.map((criterion) => transformInvalidCriteria(criterion)));

        checkPersonBsnApiRecords();

        setAutoSubmit(
            digidAvailable &&
                confirmCriteriaOnly &&
                invalidCriteria?.length > 0 &&
                ['IIT', 'bus_2020', 'meedoen'].includes(fund.key),
        );
    }, [
        bsnIsKnown,
        transformInvalidCriteria,
        confirmCriteriaOnly,
        digidAvailable,
        from,
        fund,
        fundRequestIsAvailable,
        fundRequests,
        usesHouseholdProfiles,
        hasDateDependency,
        recordTypesByKey,
        getFirstActiveFundVoucher,
        goToActivationComponent,
        navigateState,
        vouchers,
        checkPersonBsnApiRecords,
    ]);

    useEffect(() => {
        if (!pendingCriteria.some((item) => item.requested !== shouldRequestRecord(item))) {
            return;
        }

        setPendingCriteria(
            pendingCriteria.map((item) => {
                const requested = shouldRequestRecord(item);

                if (requested === item.requested) {
                    return item;
                }

                if (requested) {
                    const prefill =
                        item.fill_type === 'prefill'
                            ? personPrefills?.person.find((record) => record.record_type_key === item.record_type_key)
                            : null;

                    return { ...item, requested, input_value: prefill?.value ?? item.input_value };
                }

                return {
                    ...item,
                    requested,
                    input_value: fundService.getCriterionControlDefaultValue(item.record_type, item.operator),
                    files: [],
                    files_uid: [],
                    errors: undefined,
                    is_checked: undefined,
                };
            }),
        );
    }, [fundService, pendingCriteria, personPrefills, shouldRequestRecord]);

    useEffect(() => {
        if (autoSubmit && steps?.[step] == 'confirm_criteria' && !autoSubmitted) {
            setAutoSubmitted(true);
            submitConfirmCriteria();
        }
    }, [autoSubmit, autoSubmitted, step, steps, submitConfirmCriteria]);

    if (prefillsError) {
        return <FundRequestPersonBsnApiWarning fund={fund} prefillsError={prefillsError} />;
    }

    if (
        !fund ||
        !vouchers ||
        !fundRequests ||
        (steps[step] == 'confirm_criteria' && autoSubmit) ||
        (hasPersonBsnApi && !personPrefills)
    ) {
        return <BlockShowcase />;
    }

    return (
        <BlockShowcase breadcrumbItems={[]} loaderElement={<BlockLoader type={'full'} />}>
            {!digiExpired && (
                <div className="block block-sign_up" data-dusk="fundRequestForm">
                    <div className="block-wrapper form">
                        {steps[step] == 'email_setup' && (
                            <FundRequestStepEmailSetup
                                fund={fund}
                                step={step}
                                prevStep={prevStep}
                                nextStep={nextStep}
                                progress={
                                    <FundRequestProgress step={step} steps={steps} criteriaSteps={criteriaStepKeys} />
                                }
                                bsnWarning={<FundRequestBsnWarning fund={fund} setDigidExpired={setDigidExpired} />}
                            />
                        )}

                        {steps[step] == 'criteria' && (
                            <FundRequestStepCriteriaOverview
                                fund={fund}
                                step={step}
                                onPrevStep={prevStep}
                                onNextStep={nextStep}
                                criteriaSteps={criteriaSteps}
                                progress={
                                    <FundRequestProgress step={step} steps={steps} criteriaSteps={criteriaStepKeys} />
                                }
                                bsnWarning={<FundRequestBsnWarning fund={fund} setDigidExpired={setDigidExpired} />}
                            />
                        )}

                        {criteriaSteps?.map(
                            (criterionStep) =>
                                steps[step] == criterionStep.uid && (
                                    <FundRequestStepCriteria
                                        key={criterionStep.uid}
                                        step={step}
                                        steps={steps}
                                        fund={fund}
                                        title={criterionStep.title}
                                        onPrevStep={prevStep}
                                        onNextStep={nextStep}
                                        submitInProgress={submitInProgress}
                                        setSubmitInProgress={setSubmitInProgress}
                                        criteria={criterionStep.criteria.filter((item) => item.requested)}
                                        groups={criterionStep.groups}
                                        uploaderTemplate={criterionStep.uploaderTemplate}
                                        formDataBuild={formDataBuild}
                                        prefills={personPrefills}
                                        setCriterion={(id, update) => {
                                            setPendingCriteria((criteria) =>
                                                criteria.map((item) =>
                                                    item.id === id ? { ...item, ...update } : item,
                                                ),
                                            );
                                        }}
                                        setStepErrors={(errors) => {
                                            setPendingCriteria((criteria) =>
                                                criteria.map((item) =>
                                                    item.id in errors ? { ...item, errors: errors[item.id] } : item,
                                                ),
                                            );
                                        }}
                                        recordTypesByKey={recordTypesByKey}
                                        progress={
                                            <FundRequestProgress
                                                step={step}
                                                steps={steps}
                                                criteriaSteps={criteriaStepKeys}
                                            />
                                        }
                                        bsnWarning={
                                            <FundRequestBsnWarning fund={fund} setDigidExpired={setDigidExpired} />
                                        }
                                    />
                                ),
                        )}

                        {steps[step] == 'confirm_criteria' && !autoSubmit && (
                            <FundRequestStepConfirmCriteria
                                fund={fund}
                                step={step}
                                onSubmitConfirmCriteria={submitConfirmCriteria}
                                onPrevStep={prevStep}
                                submitInProgress={submitInProgress}
                                progress={
                                    <FundRequestProgress step={step} steps={steps} criteriaSteps={criteriaStepKeys} />
                                }
                                bsnWarning={<FundRequestBsnWarning fund={fund} setDigidExpired={setDigidExpired} />}
                            />
                        )}

                        {steps[step] == 'contact_information' && (
                            <FundRequestStepContactInformation
                                fund={fund}
                                contactInformation={contactInformation}
                                onSubmitContactInformation={submitContactInformation}
                                setContactInformation={setContactInformation}
                                contactInformationError={contactInformationError}
                                onPrevStep={prevStep}
                                shouldAddContactInfoRequired={shouldAddContactInfoRequired}
                                progress={
                                    <FundRequestProgress step={step} steps={steps} criteriaSteps={criteriaStepKeys} />
                                }
                                bsnWarning={<FundRequestBsnWarning fund={fund} setDigidExpired={setDigidExpired} />}
                            />
                        )}

                        {steps[step] == 'physical_card_request_address' && (
                            <FundRequestStepPhysicalCardRequestAddress
                                address={address}
                                setAddress={(data) => setAddress({ ...address, ...data })}
                                errors={addressError}
                                fund={fund}
                                onSubmit={() => {
                                    setProgress(0);

                                    fundRequestService
                                        .storeValidate(fund.id, { physical_card_request_address: address })
                                        .then(() => {
                                            nextStep();
                                        })
                                        .catch((err: ResponseError) => {
                                            const keys = Object.keys(err.data.errors).filter((key) =>
                                                key.startsWith('physical_card_request_address'),
                                            );

                                            // only address errors
                                            const errors = keys.reduce((errors, key) => {
                                                errors[key] = err.data.errors[key];
                                                return errors;
                                            }, {});

                                            if (Object.keys(errors).length > 0) {
                                                setAddressError(errors);
                                            } else {
                                                setAddressError({});
                                                nextStep();
                                            }
                                        })
                                        .finally(() => setProgress(100));
                                }}
                                onPrevStep={prevStep}
                                progress={
                                    <FundRequestProgress step={step} steps={steps} criteriaSteps={criteriaStepKeys} />
                                }
                                bsnWarning={<FundRequestBsnWarning fund={fund} setDigidExpired={setDigidExpired} />}
                            />
                        )}

                        {steps[step] == 'application_overview' && (
                            <FundRequestValuesOverview
                                fund={fund}
                                address={address}
                                onSubmitRequest={submitRequest}
                                criteriaSteps={criteriaSteps}
                                contactInformation={contactInformation}
                                emailSetupShow={emailSetupShow}
                                onPrevStep={prevStep}
                                progress={
                                    <FundRequestProgress step={step} steps={steps} criteriaSteps={criteriaStepKeys} />
                                }
                                bsnWarning={<FundRequestBsnWarning fund={fund} setDigidExpired={setDigidExpired} />}
                                prefills={personPrefills}
                                recordTypesByKey={recordTypesByKey}
                            />
                        )}

                        {steps[step] == 'done' && (
                            <FundRequestStepDone
                                finishError={finishError}
                                errorReason={errorReason}
                                progress={
                                    <FundRequestProgress step={step} steps={steps} criteriaSteps={criteriaStepKeys} />
                                }
                            />
                        )}

                        {!['application_overview', 'done'].includes(steps[step]) && (
                            <FundRequestHelpBlock fund={fund} />
                        )}
                    </div>
                </div>
            )}

            {digiExpired && (
                <div className="block block-sign_up" data-dusk="digidExpired">
                    <div className="block-wrapper form">
                        <FundRequestProgress step={step} steps={steps} criteriaSteps={criteriaStepKeys} />

                        <div className="sign_up-pane">
                            <h1 className="sr-only">{translate('fund_request.digid_expired.title')}</h1>
                            <h2 className="sign_up-pane-header">{translate('fund_request.digid_expired.title')}</h2>
                            <div className="sign_up-pane-body">
                                <div className="row">
                                    <div className="form-group col col-xs-8 col-xs-offset-2">
                                        <div className="block-icon">
                                            <IconTimeout />
                                        </div>
                                        <div className="text-center">
                                            <h2 className="sign_up-pane-heading">
                                                <strong>{translate('fund_request.digid_expired.title')}</strong>
                                            </h2>
                                            <p className="sign_up-pane-text">
                                                {translate('fund_request.digid_expired.description')}
                                            </p>
                                            <div className="sign_up-pane-separator" />
                                        </div>
                                        <div className="sign_up-options">
                                            {digidAvailable && (
                                                <div className="sign_up-option" onClick={startBsnVerification}>
                                                    <div className="sign_up-option-media">
                                                        <img
                                                            className="sign_up-option-media-img"
                                                            src={assetUrl('/assets/img/icon-auth/icon-auth-digid.svg')}
                                                            alt="logo DigiD"
                                                        />
                                                    </div>
                                                    <div className="sign_up-option-details">
                                                        <div className="sign_up-option-title">
                                                            {translate(
                                                                'fund_request.digid_expired.sign_in.digid.title',
                                                            )}
                                                        </div>
                                                        <div className="sign_up-option-description">
                                                            {translate(
                                                                'fund_request.digid_expired.sign_in.digid.description',
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <br />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </BlockShowcase>
    );
}
