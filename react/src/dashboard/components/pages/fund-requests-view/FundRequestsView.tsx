import React, { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { useFundRequestValidatorService } from '../../../services/FundRequestValidatorService';
import useActiveOrganization from '../../../hooks/useActiveOrganization';
import FundRequest, { FundRequestRecordGroup } from '../../../props/models/FundRequest';
import useSetProgress from '../../../hooks/useSetProgress';
import usePushSuccess from '../../../hooks/usePushSuccess';
import LoadingCard from '../../elements/loading-card/LoadingCard';
import StateNavLink from '../../../modules/state_router/StateNavLink';
import BlockCardNotes from '../../elements/block-card-notes/BlockCardNotes';
import BlockCardEmails from '../../elements/block-card-emails/BlockCardEmails';
import useOpenModal from '../../../hooks/useOpenModal';
import ModalNotification from '../../modals/ModalNotification';
import FundRequestRecord from '../../../props/models/FundRequestRecord';
import useAuthIdentity from '../../../hooks/useAuthIdentity';
import { RequestConfig, ResponseError } from '../../../props/ApiResponses';
import ModalFundRequestDecline from '../../modals/ModalFundRequestDecline';
import ModalFundRequestRecordCreate from '../../modals/ModalFundRequestRecordCreate';
import ModalFundRequestDisregard from '../../modals/ModalFundRequestDisregard';
import ModalFundRequestDisregardUndo from '../../modals/ModalFundRequestDisregardUndo';
import ModalFundRequestAssignValidator from '../../modals/ModalFundRequestAssignValidator';
import useEnvData from '../../../hooks/useEnvData';
import BrpPersonCard from '../../elements/brp-person/BrpPersonCard';
import useTranslate from '../../../hooks/useTranslate';
import { getDateCriterionHint } from '../../../helpers/fundCriteria';
import { hasPermission } from '../../../helpers/utils';
import usePushApiError from '../../../hooks/usePushApiError';
import Note from '../../../props/models/Note';
import FundRequestStateLabel from '../../elements/resource-states/FundRequestStateLabel';
import KeyValueItem from '../../elements/key-value/KeyValueItem';
import Icon from '../../../../../assets/forus-platform/resources/_platform-common/assets/img/fund-request-icon.svg';
import useEmailLogService from '../../../services/EmailLogService';
import { Permission } from '../../../props/models/Organization';
import LoaderTableCard from '../../elements/loader-table-card/LoaderTableCard';
import { DashboardRoutes } from '../../../modules/state_router/RouterBuilder';
import { sortBy } from 'lodash';
import Employee from '../../../props/models/Employee';
import classNames from 'classnames';
import FundRequestRecordsHasClarifications from './elements/FundRequestRecordsHasClarifications';
import FundRequestGroupRow from './elements/FundRequestGroupRow';
import RequestMissedRecords from './elements/RequestMissedRecords';
import ModalFundRequestApproveMissedRecords from '../../modals/approve-missed-records/ModalFundRequestApproveMissedRecords';
import useRequestMissedRecords from '../../../hooks/useRequestMissedRecords';
import useSponsorIdentitiesService from '../../../services/SponsorIdentitesService';
import ModalFundRequestApproveConfirmation from './modals/ModalFundRequestApproveConfirmation';
import ModalFundRequestApproveForm from './modals/ModalFundRequestApproveForm';
import ModalFundRequestApproveHousehold from './modals/ModalFundRequestApproveHousehold';
import HouseholdMembersTable from './elements/household/HouseholdMembersTable';

export type FundRequestRecordLocal = FundRequestRecord & { hasContent: boolean; group_id?: number };

export type FundRequestRecordGroupLocal = FundRequestRecordGroup & {
    records?: Array<FundRequestRecordLocal>;
    hasContent?: boolean;
};

export type FundRequestLocal = FundRequest & {
    // records: Array<FundRequestRecordLocal>;
    record_has_clarifications: Array<FundRequestRecordLocal>;
    record_groups: Array<FundRequestRecordGroupLocal>;
    assignable_employees: Array<Employee>;
    can_disregarded: boolean;
    can_disregarded_undo: boolean;
    is_assignable: boolean;
    is_assignable_as_supervisor: boolean;
    is_assigned: boolean;
    can_validate_records: boolean;
    can_add_partner_bsn: boolean;
    can_resign: boolean;
    can_resign_as_supervisor: boolean;
    has_actions: boolean;
};

export default function FundRequestsView() {
    const authIdentity = useAuthIdentity();
    const fundRequestId = parseInt(useParams().id);

    const envData = useEnvData();

    const openModal = useOpenModal();
    const translate = useTranslate();
    const pushSuccess = usePushSuccess();
    const pushApiError = usePushApiError();
    const setProgress = useSetProgress();

    const emailLogService = useEmailLogService();
    const activeOrganization = useActiveOrganization();
    const fundRequestService = useFundRequestValidatorService();
    const sponsorIdentitiesService = useSponsorIdentitiesService();

    const [fundRequest, setFundRequest] = useState<FundRequest>(null);
    const [showCriteria, setShowCriteria] = useState(null);
    const [uncollapsedRecords, setUncollapsedRecords] = useState<Array<number>>([]);
    const [uncollapsedRecordGroups, setUncollapsedRecordGroups] = useState<Array<number>>([]);

    const { hasWarningMissedRecords, hasInfoMissedRecords } = useRequestMissedRecords(fundRequest);

    const canValidateRecords = hasPermission(activeOrganization, Permission.VALIDATE_RECORDS);

    const fund = useMemo(() => {
        return fundRequest?.fund;
    }, [fundRequest]);

    const enableCustomConfirmationModal = useMemo(() => {
        return (
            envData?.config?.fund_requests_use_custom_modal ||
            (activeOrganization?.allow_payouts &&
                ((fund?.allow_preset_amounts_validator && fund?.amount_presets?.length > 0) ||
                    fund?.allow_custom_amounts_validator))
        );
    }, [envData, activeOrganization, fund]);

    const isValidatorsSupervisor = useMemo(
        () => activeOrganization?.permissions.includes(Permission.MANAGE_VALIDATORS),
        [activeOrganization],
    );

    const fundRequestMeta: FundRequestLocal = useMemo(() => {
        if (!fundRequest) {
            return null;
        }

        const { state, allowed_employees, employee } = fundRequest;
        const isExpired = fundRequest.expired;
        const isPending = state == 'pending';
        const isDisregarded = state == 'disregarded';

        const recordTypes = fundRequest.records.map((record) => record.record_type_key);

        const assignableEmployees = allowed_employees.filter((item) => {
            return item.identity_address !== authIdentity?.address && item.id !== employee?.id;
        });

        const hasAssignableEmployees = assignableEmployees.length > 0;
        const isAssigned = employee?.identity_address === authIdentity?.address;
        const hasPartnerBSN = recordTypes.includes('partner_bsn');

        const canUndoDisregard = isAssigned && isDisregarded && !fundRequest.replaced && canValidateRecords;

        const criteria = fundRequest.fund.criteria.map((criterion) => {
            const hint = getDateCriterionHint(criterion, translate);

            if (hint) {
                return { ...criterion, description: `${criterion.record_type.name} (${hint})` };
            }

            const operators = {
                '>': 'moet meer dan',
                '>=': 'more or equal',
                '<': 'moet minder dan',
                '<=': 'less or equal',
                '*': 'elke waarde',
            };

            const operator = operators[criterion.operator] || 'moet';
            const value = `${criterion.record_type.key === 'net_worth' ? '€' : ''}${criterion.value}`;

            return {
                ...criterion,
                description: `${criterion.record_type.name} ${operator} ${value} zijn.`,
            };
        });

        const records = fundRequest.records.map((record) => ({
            ...record,
            hasContent: record.files.length > 0 || record.clarifications.length > 0 || record.history.length > 0,
            group_id: 0,
        }));

        const recordsById = new Map(records.map((record) => [record.id, record]));

        const recordGroups: Array<FundRequestRecordGroupLocal> = fundRequest.record_groups.map((group) => {
            const groupRecords = (group.record_ids || [])
                .map((recordId) => recordsById.get(recordId))
                .filter((record) => record);

            groupRecords.forEach((record) => {
                record.group_id = group.id;
            });

            return {
                ...group,
                records: groupRecords,
                hasContent:
                    groupRecords.filter((record) => {
                        return record.files?.length || record.clarifications?.length || record.history?.length;
                    }).length > 0,
            };
        });

        return {
            ...fundRequest,
            fund: { ...fundRequest.fund, criteria },

            record_has_clarifications: records.filter((record) => record.clarifications?.length),
            record_groups: sortBy(recordGroups, 'order'),

            assignable_employees: assignableEmployees,
            can_disregarded: isAssigned && isPending,
            can_disregarded_undo: canUndoDisregard,

            is_assignable: isPending && !employee,
            is_assignable_as_supervisor: !employee && isPending && hasAssignableEmployees && isValidatorsSupervisor,

            is_assigned: isAssigned,
            can_validate_records: canValidateRecords,
            can_add_partner_bsn:
                activeOrganization?.bsn_enabled &&
                canValidateRecords &&
                isPending &&
                isAssigned &&
                !fundRequest.is_household &&
                !hasPartnerBSN,

            can_resign: isPending && isAssigned,
            can_resign_as_supervisor: isPending && employee && isValidatorsSupervisor,
            has_actions:
                !isExpired &&
                ((isPending && isAssigned) || canUndoDisregard || (isDisregarded && fundRequest.replaced)),
        };
    }, [activeOrganization, authIdentity?.address, canValidateRecords, fundRequest, isValidatorsSupervisor, translate]);

    const updateNotesRef = useRef<() => void>(null);
    const fetchEmailsRef = useRef<() => void>(null);

    const showInfoModal = useCallback(
        (title: string, message: string) => {
            openModal((modal) => (
                <ModalNotification
                    modal={modal}
                    title={title}
                    description={message}
                    className="modal-md"
                    buttonClose={{ onClick: modal.close }}
                />
            ));
        },
        [openModal],
    );

    const fetchFundRequest = useCallback(() => {
        setProgress(0);

        fundRequestService
            .read(activeOrganization.id, fundRequestId)
            .then((res) => setFundRequest(res.data.data))
            .catch(pushApiError)
            .finally(() => setProgress(100));
    }, [fundRequestService, activeOrganization, fundRequestId, setProgress, pushApiError]);

    const reloadRequest = useCallback(() => {
        fundRequestService.read(activeOrganization.id, fundRequestMeta.id).then((res) => {
            setFundRequest(res.data.data);
            fetchEmailsRef?.current?.();
            updateNotesRef?.current?.();
        }, pushApiError);
    }, [activeOrganization.id, fundRequestMeta?.id, fundRequestService, pushApiError]);

    const requestApprove = useCallback(() => {
        if (hasWarningMissedRecords && !fundRequest?.missing_records_approved) {
            return;
        }

        if (fundRequest.is_household) {
            return openModal(
                (modal) => (
                    <ModalFundRequestApproveHousehold
                        modal={modal}
                        organizationId={activeOrganization.id}
                        requestId={fundRequest.id}
                        onDone={reloadRequest}
                    />
                ),
                { closeOnNavigate: true },
            );
        }

        if (!enableCustomConfirmationModal) {
            return openModal((modal) => (
                <ModalFundRequestApproveConfirmation
                    modal={modal}
                    fundRequest={fundRequest}
                    activeOrganization={activeOrganization}
                    onDone={reloadRequest}
                    onError={(err: ResponseError) => {
                        showInfoModal('Validatie van persoonsgegeven mislukt.', `Reden: ${err.data.message}`);
                    }}
                />
            ));
        }

        fundRequestService
            .formula(activeOrganization.id, fundRequest?.id)
            .then((res) => {
                openModal((modal) => (
                    <ModalFundRequestApproveForm
                        modal={modal}
                        formula={res.data}
                        fundRequest={fundRequest}
                        onError={(err: ResponseError) => {
                            showInfoModal('Validatie van persoonsgegeven mislukt.', `Reden: ${err.data.message}`);
                        }}
                        onDone={reloadRequest}
                        activeOrganization={activeOrganization}
                    />
                ));
            })
            .catch(pushApiError);
    }, [
        hasWarningMissedRecords,
        enableCustomConfirmationModal,
        fundRequestService,
        activeOrganization,
        fundRequest,
        pushApiError,
        openModal,
        reloadRequest,
        showInfoModal,
    ]);

    const requestDecline = useCallback(() => {
        openModal((modal) => (
            <ModalFundRequestDecline
                modal={modal}
                fundRequest={fundRequestMeta}
                organization={activeOrganization}
                onSubmitted={(err) => {
                    if (err) {
                        return showInfoModal(
                            'U kunt op dit moment deze aanvragen niet weigeren.',
                            `Reden: ${err.data.message}`,
                        );
                    }

                    reloadRequest();
                    pushSuccess('Gelukt!', 'Aanvraag is geweigerd.');
                }}
            />
        ));
    }, [activeOrganization, fundRequestMeta, openModal, pushSuccess, reloadRequest, showInfoModal]);

    const requestDisregard = useCallback(() => {
        openModal((modal) => (
            <ModalFundRequestDisregard
                modal={modal}
                fundRequest={fundRequestMeta}
                organization={activeOrganization}
                onSubmitted={(err) => {
                    if (err) {
                        return showInfoModal(
                            'U kunt op dit moment deze aanvragen niet weigeren.',
                            `Reden: ${err.data.message}`,
                        );
                    }

                    reloadRequest();
                    pushSuccess('Gelukt!', 'Aanvraag is niet behandelen.');
                }}
            />
        ));
    }, [activeOrganization, fundRequestMeta, openModal, pushSuccess, reloadRequest, showInfoModal]);

    const requestDisregardUndo = useCallback(() => {
        openModal((modal) => (
            <ModalFundRequestDisregardUndo
                modal={modal}
                fundRequest={fundRequestMeta}
                organization={activeOrganization}
                onSubmitted={(err) => {
                    if (err) {
                        return showInfoModal(
                            'U kunt op dit moment deze aanvragen niet weigeren.',
                            `Reden: ${err.data.message}`,
                        );
                    }

                    reloadRequest();
                    pushSuccess('Gelukt!', 'Aanvraag is niet behandelen.');
                }}
            />
        ));
    }, [activeOrganization, fundRequestMeta, openModal, pushSuccess, reloadRequest, showInfoModal]);

    const assignRequestAsSupervisor = useCallback(() => {
        openModal((modal) => (
            <ModalFundRequestAssignValidator
                modal={modal}
                fundRequest={fundRequestMeta}
                organization={activeOrganization}
                employees={fundRequestMeta.assignable_employees}
                onSubmitted={(err) => {
                    if (err) {
                        return showInfoModal(
                            'U kunt op dit moment deze aanvragen niet weigeren.',
                            `Reden: ${err.data.message}`,
                        );
                    }

                    reloadRequest();
                    pushSuccess('Gelukt!', 'Persoonsgegeven toegevoegd.');
                }}
            />
        ));
    }, [openModal, fundRequestMeta, activeOrganization, reloadRequest, pushSuccess, showInfoModal]);

    const assignRequest = useCallback(
        () =>
            fundRequestService
                .assign(activeOrganization?.id, fundRequestMeta.id)
                .then(() => {
                    pushSuccess('Gelukt!', 'U bent nu toegewezen aan deze aanvraag.');
                    reloadRequest();
                })
                .catch(pushApiError),
        [fundRequestService, activeOrganization?.id, fundRequestMeta?.id, pushSuccess, reloadRequest, pushApiError],
    );

    const requestResignAllEmployeesAsSupervisor = useCallback(() => {
        fundRequestService
            .resignAllEmployeesAsSupervisor(activeOrganization.id, fundRequestMeta.id)
            .then(() => {
                pushSuccess('Gelukt!', 'U heeft zich afgemeld van deze aanvraag.');
                reloadRequest();
            })
            .catch(pushApiError);
    }, [activeOrganization.id, fundRequestMeta, fundRequestService, pushApiError, pushSuccess, reloadRequest]);

    const requestResign = useCallback(() => {
        if (!fundRequestMeta.can_resign) {
            return requestResignAllEmployeesAsSupervisor();
        }

        fundRequestService
            .resign(activeOrganization.id, fundRequestMeta.id)
            .then(() => {
                pushSuccess('Gelukt!', 'U heeft zich afgemeld van deze aanvraag.');
                reloadRequest();
            })
            .catch(pushApiError);
    }, [
        activeOrganization,
        fundRequestMeta,
        fundRequestService,
        pushApiError,
        pushSuccess,
        reloadRequest,
        requestResignAllEmployeesAsSupervisor,
    ]);

    const appendRecord = useCallback(() => {
        openModal((modal) => (
            <ModalFundRequestRecordCreate
                modal={modal}
                fundRequest={fundRequestMeta}
                organization={activeOrganization}
                onCreated={() => {
                    pushSuccess('Gelukt!', 'Persoonsgegeven toegevoegd.');
                    reloadRequest();
                }}
            />
        ));
    }, [activeOrganization, fundRequestMeta, openModal, pushSuccess, reloadRequest]);

    const fetchNotes = useCallback(
        (query = {}, config: RequestConfig = {}) =>
            fundRequestService.notes(activeOrganization.id, fundRequestMeta.id, query, config),
        [activeOrganization?.id, fundRequestMeta?.id, fundRequestService],
    );

    const fetchEmailLogs = useCallback(
        (query = {}, config: RequestConfig = {}) =>
            emailLogService.list(activeOrganization.id, { fund_request_id: fundRequestMeta.id, ...query }, config),
        [activeOrganization?.id, fundRequestMeta?.id, emailLogService],
    );

    const deleteNote = useCallback(
        (note: Note) => fundRequestService.noteDestroy(activeOrganization.id, fundRequestMeta.id, note.id),
        [activeOrganization?.id, fundRequestMeta?.id, fundRequestService],
    );

    const storeNote = useCallback(
        (data: object) => fundRequestService.storeNote(activeOrganization.id, fundRequestMeta.id, data),
        [activeOrganization?.id, fundRequestMeta?.id, fundRequestService],
    );

    const fetchBrpPerson = useCallback(
        (data: object = {}) =>
            sponsorIdentitiesService.getPersonBsn(activeOrganization.id, fundRequestMeta.identity_id, data),
        [activeOrganization.id, fundRequestMeta?.identity_id, sponsorIdentitiesService],
    );

    const requestApproveMissedRecords = useCallback(
        (data: { note: string }) => {
            fundRequestService.approveMissedRecords(activeOrganization.id, fundRequest.id, data).then((res) => {
                setFundRequest(res.data.data);
                fetchEmailsRef?.current?.();
                updateNotesRef?.current?.();
            });
        },
        [fundRequestService, activeOrganization?.id, fundRequest?.id],
    );

    const resolveMissingRecords = useCallback(() => {
        openModal((modal) => (
            <ModalFundRequestApproveMissedRecords
                modal={modal}
                onSubmit={(data) => requestApproveMissedRecords(data)}
            />
        ));
    }, [openModal, requestApproveMissedRecords]);

    useEffect(() => {
        fetchFundRequest();
    }, [fetchFundRequest]);

    if (!fundRequestMeta) {
        return <LoadingCard />;
    }

    const hasCollapsedRecordGroups = fundRequestMeta.record_groups.some(
        (group) => !uncollapsedRecordGroups.includes(group.id),
    );
    const hasCollapsedRecords = fundRequestMeta.records.some((record) => !uncollapsedRecords.includes(record.id));
    const hasCollapsedGroupsOrRecords = hasCollapsedRecordGroups || hasCollapsedRecords;

    return (
        <Fragment>
            <div className="block block-breadcrumbs">
                <StateNavLink
                    name={DashboardRoutes.FUND_REQUESTS}
                    params={{ organizationId: activeOrganization?.id }}
                    activeExact={true}
                    className="breadcrumb-item">
                    {translate('validation_requests.header.title')}
                </StateNavLink>
                <div className="breadcrumb-item active">{`#${fundRequestMeta.id}`}</div>
            </div>

            <div className="card" data-dusk="fundRequestPageContent">
                <div className="card-header">
                    <div className="card-title flex flex-grow flex-gap">
                        <Icon />

                        <div className="flex flex-gap-sm flex-self-center">
                            Aanvraag ID
                            <div className="text-strong">#{fundRequestMeta.id}</div>
                        </div>
                    </div>

                    {['pending', 'disregarded'].includes(fundRequestMeta.state) && (
                        <div className="flex flex-gap">
                            {fundRequestMeta.employee && (
                                <div className="block block-fund-request-assigned">
                                    <div className="block-fund-request-assigned-key">
                                        {translate('validation_requests.labels.assigned_to_employee')}:
                                    </div>

                                    {fundRequestMeta.is_assigned ? (
                                        <div className="block-fund-request-assigned-value">
                                            <em className="mdi mdi-account" />
                                            Toegewezen aan mij
                                        </div>
                                    ) : (
                                        <div className="block-fund-request-assigned-value">
                                            <em className="mdi mdi-account-outline" />
                                            {fundRequestMeta.employee.email}
                                        </div>
                                    )}
                                </div>
                            )}

                            {!fundRequestMeta.expired && (
                                <div className="button-group">
                                    {fundRequestMeta.is_assignable && (
                                        <button
                                            className={classNames(
                                                'button',
                                                fundRequestMeta.is_assignable_as_supervisor
                                                    ? 'button-default'
                                                    : 'button-primary',
                                            )}
                                            data-dusk="fundRequestAssignBtn"
                                            onClick={() => assignRequest()}>
                                            <em className="mdi mdi-account-plus icon-start" />
                                            {translate('validation_requests.buttons.assign_to_me')}
                                        </button>
                                    )}

                                    {fundRequestMeta.is_assignable_as_supervisor && (
                                        <button
                                            className="button button-primary"
                                            onClick={assignRequestAsSupervisor}
                                            data-dusk="fundRequestAssignAsSupervisorBtn">
                                            <em className="mdi mdi-account-details-outline icon-start" />
                                            {translate('validation_requests.buttons.assign')}
                                        </button>
                                    )}

                                    {(fundRequestMeta.can_resign || fundRequestMeta.can_resign_as_supervisor) && (
                                        <button
                                            className="button button-default"
                                            onClick={requestResign}
                                            data-dusk="fundRequestResignBtn">
                                            <em className="mdi mdi-close icon-start" />
                                            {translate('validation_requests.buttons.resign')}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="card-section">
                    <div className="card-block card-block-keyvalue">
                        <KeyValueItem label={translate('validation_requests.labels.state')}>
                            <FundRequestStateLabel fundRequest={fundRequest} />
                        </KeyValueItem>

                        <KeyValueItem label={translate('validation_requests.labels.fund_name')}>
                            <Fragment>
                                {fundRequestMeta.fund.name}
                                <span
                                    className="keyvalue-value-info-block-toggle"
                                    onClick={() => setShowCriteria(!showCriteria)}>
                                    Voorwaarden ({fundRequestMeta.fund.criteria.length})
                                    <em
                                        className={classNames(
                                            'mdi',
                                            showCriteria ? 'mdi-chevron-up' : 'mdi-chevron-down',
                                        )}
                                    />
                                </span>
                            </Fragment>
                        </KeyValueItem>

                        {showCriteria && (
                            <div className="keyvalue-item-info-block">
                                <ul>
                                    {fundRequestMeta.fund.criteria.map((criterion) => (
                                        <li key={criterion.id}>
                                            <em className="mdi mdi-check" />
                                            {criterion.description}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <KeyValueItem label={translate('validation_requests.labels.created_at')}>
                            {fundRequestMeta.created_at_locale}
                        </KeyValueItem>

                        <KeyValueItem label={translate('validation_requests.labels.assigned_to_employee')}>
                            {fundRequestMeta.employee?.email || 'Nog niet toegewezen'}
                        </KeyValueItem>

                        {['pending', 'disregarded'].includes(fundRequestMeta.state) && (
                            <KeyValueItem label={translate('validation_requests.labels.lead_time')}>
                                {fundRequestMeta.lead_time_locale}
                            </KeyValueItem>
                        )}

                        {fundRequestMeta.state == 'disregarded' && (
                            <KeyValueItem label={translate('validation_requests.labels.disregarded_at')}>
                                {fundRequestMeta.resolved_at_locale}
                            </KeyValueItem>
                        )}

                        {fundRequestMeta.state == 'approved' && (
                            <KeyValueItem label={translate('validation_requests.labels.accepted_at')}>
                                {fundRequestMeta.resolved_at_locale}
                            </KeyValueItem>
                        )}

                        {fundRequestMeta.state == 'declined' && (
                            <KeyValueItem label={translate('validation_requests.labels.declined_at')}>
                                {fundRequestMeta.resolved_at_locale}
                            </KeyValueItem>
                        )}

                        <KeyValueItem
                            label={translate('validation_requests.labels.email')}
                            className={classNames(fundRequestMeta.email ? 'text-black' : 'text-muted')}>
                            {fundRequestMeta.email || 'Geen E-mail'}
                        </KeyValueItem>

                        <KeyValueItem
                            label={translate('validation_requests.labels.bsn')}
                            className={classNames(fundRequestMeta.bsn ? 'text-black' : 'text-muted')}>
                            {fundRequestMeta.bsn || 'Geen BSN'}
                        </KeyValueItem>

                        <KeyValueItem label={translate('validation_requests.labels.expire_at')}>
                            {fundRequestMeta.expire_at_locale}
                        </KeyValueItem>

                        {(hasWarningMissedRecords || hasInfoMissedRecords) && (
                            <RequestMissedRecords request={fundRequest} />
                        )}
                    </div>
                </div>

                {fundRequestMeta.has_actions && (
                    <div className="card-footer card-footer-primary">
                        <div className="flex flex-end">
                            {fundRequestMeta.state == 'pending' &&
                                fundRequestMeta.is_assigned &&
                                !fundRequestMeta.can_disregarded_undo &&
                                hasWarningMissedRecords &&
                                !fundRequest?.missing_records_approved && (
                                    <button
                                        className="button button-primary"
                                        onClick={resolveMissingRecords}
                                        data-dusk="fundRequestApproveBtn">
                                        <em className="mdi mdi-check icon-start" />
                                        {translate('validation_requests.buttons.approve_missing_records')}
                                    </button>
                                )}

                            {fundRequestMeta.state == 'pending' &&
                                fundRequestMeta.is_assigned &&
                                !fundRequestMeta.can_disregarded_undo && (
                                    <button
                                        className="button button-primary"
                                        onClick={requestApprove}
                                        disabled={
                                            !canValidateRecords ||
                                            (hasWarningMissedRecords && !fundRequest.missing_records_approved)
                                        }
                                        data-dusk="fundRequestApproveBtn">
                                        <em className="mdi mdi-check icon-start" />
                                        {fundRequest.is_household
                                            ? translate('validation_request_details.household.review')
                                            : translate('validation_requests.buttons.accept_all')}
                                    </button>
                                )}

                            {fundRequestMeta.state == 'pending' &&
                                fundRequestMeta.is_assigned &&
                                !fundRequestMeta.can_disregarded_undo && (
                                    <button
                                        className="button button-danger"
                                        onClick={requestDecline}
                                        data-dusk="fundRequestDeclineBtn">
                                        <em className="mdi mdi-close icon-start" />
                                        {translate('validation_requests.buttons.decline_all')}
                                    </button>
                                )}

                            {fundRequestMeta.can_disregarded && (
                                <button
                                    className="button button-default"
                                    onClick={requestDisregard}
                                    data-dusk="fundRequestDisregardBtn">
                                    <em className="mdi mdi-timer-sand-empty icon-start" />
                                    {translate('validation_requests.buttons.disregard')}
                                </button>
                            )}

                            {fundRequestMeta.can_disregarded_undo && (
                                <button className="button button-default" onClick={requestDisregardUndo}>
                                    <em className="mdi mdi-backup-restore icon-start" />
                                    {translate('validation_requests.buttons.disregard_undo')}
                                </button>
                            )}

                            {fundRequestMeta.state == 'disregarded' &&
                                !fundRequestMeta.can_disregarded_undo &&
                                fundRequestMeta.replaced && (
                                    <button className="button button-default" type="button" disabled={true}>
                                        <em className="mdi mdi-backup-restore icon-start" />
                                        {translate('validation_requests.buttons.disregard_undo_disabled_replaced')}
                                    </button>
                                )}
                        </div>
                    </div>
                )}
            </div>

            {fundRequest.household_outcomes && (
                <div className="card" data-dusk="householdHistory">
                    <div className="card-header">
                        <div className="card-title">{translate('validation_request_details.household.history')}</div>
                    </div>

                    <div className="card-section">
                        <div className="card-block card-block-table">
                            <div className="table-wrapper table-wrapper-scroll">
                                <HouseholdMembersTable members={fundRequest.household_outcomes} />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeOrganization.has_person_bsn_api && fundRequestMeta.bsn && fundRequestMeta.is_assigned && (
                <BrpPersonCard fetchPerson={fetchBrpPerson} />
            )}

            {fundRequestMeta.note && (
                <div className="card">
                    <div className="card-header">
                        <div className="card-title">{translate('validation_requests.labels.note_title')}</div>
                    </div>
                    <div className="card-section">
                        <div className="flex">
                            <div className="flex">
                                <div className="card-block">{fundRequestMeta.note}</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {fundRequestMeta.record_has_clarifications.length > 0 && (
                <FundRequestRecordsHasClarifications
                    fundRequest={fundRequestMeta}
                    setUncollapsedRecords={setUncollapsedRecords}
                    setUncollapsedRecordGroups={setUncollapsedRecordGroups}
                />
            )}

            <div className="card">
                <div className="card-header">
                    <div className="flex flex-grow card-title">
                        {translate('validation_requests.labels.records')} ({fundRequestMeta.records.length})
                    </div>

                    <div className="card-header-filters">
                        <div className="block block-inline-filters">
                            <button
                                data-dusk="toggleCollapseBtn"
                                className="button button-default button-sm"
                                onClick={() => {
                                    if (hasCollapsedGroupsOrRecords) {
                                        setUncollapsedRecordGroups(
                                            fundRequestMeta.record_groups.map((group) => group.id),
                                        );
                                        setUncollapsedRecords(fundRequestMeta.records.map((record) => record.id));
                                        return;
                                    }

                                    setUncollapsedRecordGroups([]);
                                    setUncollapsedRecords([]);
                                }}>
                                <em
                                    className={classNames(
                                        'mdi',
                                        'icon-start',
                                        hasCollapsedGroupsOrRecords
                                            ? 'mdi-arrow-expand-vertical'
                                            : 'mdi-arrow-collapse-vertical',
                                    )}
                                />
                                {translate(
                                    `validation_requests.buttons.${
                                        hasCollapsedGroupsOrRecords ? 'uncollapse' : 'collapse'
                                    }`,
                                )}
                            </button>

                            {!fundRequestMeta.expired && fundRequestMeta.can_add_partner_bsn && (
                                <button
                                    className="button button-primary button-sm"
                                    data-dusk="addPartnerBsnBtn"
                                    onClick={appendRecord}>
                                    <em className="mdi mdi-plus icon-start" />
                                    {translate('validation_requests.buttons.add_partner_bsn')}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
                <LoaderTableCard
                    empty={fundRequestMeta.record_groups.length === 0}
                    emptyTitle={'Geen records'}
                    columns={fundRequestService.getRecordGroupsColumns()}>
                    {fundRequestMeta.record_groups.map((group: FundRequestRecordGroupLocal) => (
                        <FundRequestGroupRow
                            key={group.id}
                            organization={activeOrganization}
                            group={group}
                            fundRequest={fundRequestMeta}
                            uncollapsedRecords={uncollapsedRecords}
                            setUncollapsedRecords={setUncollapsedRecords}
                            uncollapsedRecordGroups={uncollapsedRecordGroups}
                            setUncollapsedRecordGroups={setUncollapsedRecordGroups}
                            reloadRequest={reloadRequest}
                        />
                    ))}
                </LoaderTableCard>
            </div>

            <BlockCardNotes
                showCreate={fundRequestMeta.is_assigned}
                fetchNotes={fetchNotes}
                deleteNote={deleteNote}
                storeNote={storeNote}
                fetchNotesRef={updateNotesRef}
            />

            <BlockCardEmails
                fetchLogEmails={fetchEmailLogs}
                organization={activeOrganization}
                fetchEmailsRef={fetchEmailsRef}
            />
        </Fragment>
    );
}
