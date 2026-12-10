import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import useLatestRequestWithProgress from '../../../../dashboard/hooks/useLatestRequestWithProgress';
import useOpenModal from '../../../../dashboard/hooks/useOpenModal';
import usePushDanger from '../../../../dashboard/hooks/usePushDanger';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import { ResponseError } from '../../../../dashboard/props/ApiResponses';
import useAssetUrl from '../../../hooks/useAssetUrl';
import { useNavigateState } from '../../../modules/state_router/Router';
import { WebshopRoutes } from '../../../modules/state_router/RouterBuilder';
import VoucherPass from '../../../props/models/VoucherPass';
import { useVoucherPassService } from '../../../services/VoucherPassService';
import BlockLoader from '../../elements/block-loader/BlockLoader';
import BlockShowcase from '../../elements/block-showcase/BlockShowcase';
import Section from '../../elements/sections/Section';
import ModalNotification from '../../modals/ModalNotification';
import VoucherPassCards from './elements/VoucherPassCards';
import PaneGroup from '../../elements/block-panel-group/PaneGroup';
import DetailsHelpPanel from '../../elements/details-help-panel/DetailsHelpPanel';
import DetailsHowItWorksPanel from '../../elements/details-how-it-works-panel/DetailsHowItWorksPanel';
import PassVouchersPanel from './elements/PassVouchersPanel';
import PassTransactionsPanel from './elements/PassTransactionsPanel';
import PassReservationsPanel from './elements/PassReservationsPanel';

export default function VoucherPassesShow() {
    const { id } = useParams();
    const assetUrl = useAssetUrl();
    const translate = useTranslate();
    const pushDanger = usePushDanger();
    const navigateState = useNavigateState();
    const openModal = useOpenModal();

    const passService = useVoucherPassService();

    const [pass, setPass] = useState<VoucherPass | null>(null);
    const [updating, setUpdating] = useState(false);

    const title = pass?.label ?? pass?.code ?? translate('voucher_passes.details.title');

    const runLatestRequest = useLatestRequestWithProgress();

    const updateOwnerDeactivation = (deactivated: boolean) => {
        setUpdating(true);

        passService
            .updateOwnerDeactivation(pass.id, deactivated)
            .then((response) => setPass(response.data.data))
            .catch((error: ResponseError) => pushDanger(translate('push.error'), error.data?.message))
            .finally(() => setUpdating(false));
    };

    const confirmPassActivationChange = () => {
        const deactivate = pass.can_deactivate;

        openModal((modal) => (
            <ModalNotification
                modal={modal}
                type="confirm"
                title={
                    deactivate
                        ? translate('voucher_passes.details.confirm_deactivation')
                        : translate('voucher_passes.details.confirm_reactivation')
                }
                description={
                    deactivate
                        ? translate('voucher_passes.details.deactivation_description')
                        : translate('voucher_passes.details.reactivation_description')
                }
                confirmBtnText={translate(
                    deactivate
                        ? translate('voucher_passes.details.deactivate')
                        : translate('voucher_passes.details.reactivate'),
                )}
                onConfirm={() => updateOwnerDeactivation(deactivate)}
            />
        ));
    };

    useEffect(() => {
        runLatestRequest((config) => passService.get(id, config), {
            onSuccess: (response) => setPass(response.data.data),
            onError: (error: ResponseError) => {
                pushDanger(translate('push.error'), error.data?.message);
                navigateState(WebshopRoutes.VOUCHER_PASSES, {}, {}, { replace: true });
            },
        });
    }, [id, navigateState, passService, pushDanger, runLatestRequest, translate]);

    return (
        <BlockShowcase
            narrow={true}
            breadcrumbItems={[
                { name: translate('voucher.breadcrumbs.home'), state: WebshopRoutes.HOME },
                { name: translate('voucher_passes.title'), state: WebshopRoutes.VOUCHER_PASSES },
                { name: title },
            ]}>
            <Section type="voucher_details">
                <div className="block block-pass">
                    <div className="pass-overview">
                        <div className="pass-overview-media">
                            <img
                                className="pass-overview-image"
                                src={assetUrl('/assets/img/voucher-pass-logo.svg')}
                                alt=""
                            />
                        </div>

                        <div className="pass-overview-content">
                            <h1 className="pass-overview-title">{title}</h1>
                            <div className="pass-overview-description">
                                {translate('voucher_passes.details.description')}
                            </div>
                        </div>
                    </div>

                    {pass ? (
                        <VoucherPassCards
                            pass={pass}
                            updating={updating}
                            onConfirmPassActivationChange={confirmPassActivationChange}
                        />
                    ) : (
                        <BlockLoader />
                    )}

                    {pass && (
                        <PaneGroup>
                            {pass.state === 'active' && (
                                <>
                                    <PassVouchersPanel passId={pass.id} />
                                    <PassTransactionsPanel passId={pass.id} />
                                    <PassReservationsPanel passId={pass.id} />
                                    <DetailsHowItWorksPanel html={pass.how_it_works_html} />
                                </>
                            )}

                            <DetailsHelpPanel email={pass.organization.email} phone={pass.organization.phone} />
                        </PaneGroup>
                    )}
                </div>
            </Section>
        </BlockShowcase>
    );
}
