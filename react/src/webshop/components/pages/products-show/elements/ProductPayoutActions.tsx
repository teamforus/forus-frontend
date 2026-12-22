import React, { Fragment, useEffect, useState } from 'react';
import useLatestRequestWithProgress from '../../../../../dashboard/hooks/useLatestRequestWithProgress';
import useOpenModal from '../../../../../dashboard/hooks/useOpenModal';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import type Voucher from '../../../../../dashboard/props/models/Voucher';
import useAuthIdentity from '../../../../hooks/useAuthIdentity';
import useBankAccountsForPayout from '../../../../hooks/useBankAccountsForPayout';
import useEnvData from '../../../../hooks/useEnvData';
import usePayoutButtonVouchers from '../../../../hooks/usePayoutButtonVouchers';
import { useNavigateState } from '../../../../modules/state_router/Router';
import { WebshopRoutes } from '../../../../modules/state_router/RouterBuilder';
import type Product from '../../../../props/models/Product';
import { useVoucherService } from '../../../../services/VoucherService';
import useStartFundRequest from '../../../elements/top-navbar/desktop/hooks/useStartFundRequest';
import ModalVoucherPayout from '../../../modals/ModalVoucherPayout';

export default function ProductPayoutActions({ product, onShowFunds }: { product: Product; onShowFunds: () => void }) {
    const openModal = useOpenModal();
    const envData = useEnvData();
    const translate = useTranslate();
    const authIdentity = useAuthIdentity();
    const navigateState = useNavigateState();
    const startFundRequest = useStartFundRequest();

    const voucherService = useVoucherService();

    const [vouchers, setVouchers] = useState<Voucher[]>([]);

    const bankAccounts = useBankAccountsForPayout();
    const runVoucherRequest = useLatestRequestWithProgress();
    const eligibleVouchers = usePayoutButtonVouchers(vouchers, bankAccounts, 'products');

    useEffect(() => {
        if (!authIdentity) {
            return;
        }

        runVoucherRequest((config) => voucherService.list({ type: 'regular', state: 'active' }, config), {
            onStart: () => setVouchers([]),
            onSuccess: (res) => setVouchers(res.data.data),
        });
    }, [authIdentity, runVoucherRequest, voucherService]);

    const openPayoutModal = () => {
        openModal((modal) => (
            <ModalVoucherPayout
                modal={modal}
                onCreated={() => navigateState(WebshopRoutes.PAYOUTS)}
                vouchers={eligibleVouchers}
            />
        ));
    };

    if (!authIdentity) {
        return (
            <Fragment>
                <button
                    type="button"
                    className="button button-dark button-fill"
                    onClick={() => startFundRequest({ reset: 1 })}>
                    {translate('product.labels.login_to_order')}
                </button>

                {product.funds.length > 0 && (
                    <div className="product-overview-apply">
                        {translate(
                            `product.labels.${envData.client_key}.dont_have_voucher`,
                            {},
                            'product.labels.dont_have_voucher',
                        )}
                        <button type="button" className="product-overview-apply-link" onClick={onShowFunds}>
                            {translate('product.labels.request_one_now')}
                            <em className="mdi mdi-chevron-right" aria-hidden="true" />
                        </button>
                    </div>
                )}
            </Fragment>
        );
    }

    return eligibleVouchers.length > 0 ? (
        <button
            type="button"
            className="button button-primary button-fill flex flex-center"
            data-dusk="openProductPayoutModal"
            onClick={openPayoutModal}>
            <em className="mdi mdi-cash-refund" aria-hidden="true" />
            {translate('voucher.actions.transfer_to_bank')}
        </button>
    ) : null;
}
