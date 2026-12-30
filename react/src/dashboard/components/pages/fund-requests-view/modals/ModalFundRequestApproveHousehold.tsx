import React, { useCallback, useEffect, useState } from 'react';
import useTranslate from '../../../../hooks/useTranslate';
import usePushApiError from '../../../../hooks/usePushApiError';
import { ModalState } from '../../../../modules/modals/context/ModalContext';
import { ResponseError } from '../../../../props/ApiResponses';
import { HouseholdPreview } from '../../../../props/models/FundRequest';
import { useFundRequestValidatorService } from '../../../../services/FundRequestValidatorService';
import CheckboxControl from '../../../elements/forms/controls/CheckboxControl';
import FormPane from '../../../elements/forms/elements/FormPane';
import FormPaneContainer from '../../../elements/forms/elements/FormPaneContainer';
import InfoBox from '../../../elements/info-box/InfoBox';
import LoadingCard from '../../../elements/loading-card/LoadingCard';
import ModalNotification from '../../../modals/ModalNotification';
import HouseholdMembersTable from '../elements/household/HouseholdMembersTable';

export default function ModalFundRequestApproveHousehold({
    modal,
    organizationId,
    requestId,
    onDone,
}: {
    modal: ModalState;
    organizationId: number;
    requestId: number;
    onDone: () => void;
}) {
    const translate = useTranslate();
    const pushApiError = usePushApiError();

    const service = useFundRequestValidatorService();

    const [printRequested, setPrintRequested] = useState(true);
    const [preview, setPreview] = useState<HouseholdPreview>(null);

    const delivery = preview?.delivery;
    const canSubmit = !!preview?.preview_version && !modal.loading && !modal.processing;
    const hasSharedPasses = preview?.members.some((member) => member.slot !== 'applicant' && member.passes.length > 0);

    const showReviewError = useCallback(
        (error: ResponseError) => {
            const errors = error.status === 422 ? error.data?.errors : null;
            const message =
                errors?.preview_version?.[0] ||
                errors?.records?.[0] ||
                errors?.fund?.[0] ||
                errors?.print_requested?.[0] ||
                Object.values(errors ?? {}).find((messages) => messages?.length)?.[0];

            pushApiError(message ? { ...error, data: { ...error.data, message } } : error);
        },
        [pushApiError],
    );

    const approve = useCallback(() => {
        if (!canSubmit) {
            return;
        }

        modal.setProcessing(true);

        service
            .householdApprove(organizationId, requestId, {
                preview_version: preview.preview_version,
                print_requested: preview.pass_count > 0 && printRequested,
            })
            .then(onDone)
            .catch(showReviewError)
            .finally(() => {
                modal.setProcessing(false);
                setTimeout(modal.close);
            });
    }, [canSubmit, modal, service, organizationId, requestId, preview, printRequested, onDone, showReviewError]);

    useEffect(() => {
        if (modal.loading) {
            return;
        }

        let active = true;
        setPreview(null);

        service
            .householdPreview(organizationId, requestId)
            .then((response) => {
                if (active && !modal.loading) {
                    setPreview(response.data);
                }
            })
            .catch((error: ResponseError) => {
                if (active && !modal.loading) {
                    showReviewError(error);
                    modal.close();
                }
            });

        return () => {
            active = false;
        };
    }, [modal, modal.loading, organizationId, requestId, service, showReviewError]);

    return (
        <ModalNotification
            modal={modal}
            dusk="householdReview"
            className="modal-lg"
            title={translate('validation_request_details.household.title')}
            description={
                <div className="text-center">
                    {translate('validation_request_details.household.description')}{' '}
                    {hasSharedPasses && translate('validation_request_details.household.shared')}
                </div>
            }
            buttonClose={{ onClick: modal.close, text: translate('validation_request_details.household.close') }}
            buttonSubmit={{ onClick: approve, text: translate('validation_request_details.household.approve') }}
            submitDisabled={!canSubmit}>
            {preview ? (
                <FormPaneContainer className="form block block-approve-fund-request">
                    <div className="approve-request-formula table-wrapper table-wrapper-scroll">
                        <HouseholdMembersTable members={preview.members} preview />
                    </div>

                    <FormPane title={translate('validation_request_details.household.printing')}>
                        <div
                            className="block block-compact-datalist compact-datalist-no-last-border"
                            data-dusk="householdDelivery">
                            <div className="datalist-row">
                                <div className="datalist-key">
                                    {translate('validation_request_details.household.pass_count')}
                                </div>
                                <div className="datalist-value">{preview.pass_count}</div>
                            </div>

                            {delivery && (
                                <>
                                    <div className="datalist-row">
                                        <div className="datalist-key">
                                            {translate('validation_request_details.household.recipient')}
                                        </div>
                                        <div className="datalist-value">{delivery.recipient}</div>
                                    </div>

                                    <div className="datalist-row">
                                        <div className="datalist-key">
                                            {translate('validation_request_details.household.address')}
                                        </div>
                                        <div className="datalist-value">
                                            {delivery.address}, {delivery.postal_code} {delivery.city}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {delivery && (
                            <div className="flex flex-vertical flex-gap">
                                <CheckboxControl
                                    dusk="householdPrintRequested"
                                    narrow
                                    checked={printRequested}
                                    disabled={modal.processing}
                                    onChange={(_, checked) => setPrintRequested(checked)}
                                    title={translate('validation_request_details.household.request_print')}
                                />

                                <InfoBox>{translate('validation_request_details.household.print_hint')}</InfoBox>
                            </div>
                        )}
                    </FormPane>
                </FormPaneContainer>
            ) : (
                <LoadingCard
                    type="standalone"
                    description={translate('validation_request_details.household.loading')}
                />
            )}
        </ModalNotification>
    );
}
