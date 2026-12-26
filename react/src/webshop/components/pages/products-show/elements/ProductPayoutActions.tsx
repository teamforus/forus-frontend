import React, { useEffect, useState } from 'react';
import useLatestRequestWithProgress from '../../../../../dashboard/hooks/useLatestRequestWithProgress';
import useOpenModal from '../../../../../dashboard/hooks/useOpenModal';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import type Voucher from '../../../../../dashboard/props/models/Voucher';
import useBankAccountsForPayout from '../../../../hooks/useBankAccountsForPayout';
import usePayoutButtonVouchers from '../../../../hooks/usePayoutButtonVouchers';
import { useNavigateState } from '../../../../modules/state_router/Router';
import { WebshopRoutes } from '../../../../modules/state_router/RouterBuilder';
import { useVoucherService } from '../../../../services/VoucherService';
import ModalVoucherPayout from '../../../modals/ModalVoucherPayout';

export default function ProductPayoutActions() {
    const openModal = useOpenModal();
    const translate = useTranslate();
    const navigateState = useNavigateState();

    const voucherService = useVoucherService();

    const [vouchers, setVouchers] = useState<Voucher[]>([]);

    const bankAccounts = useBankAccountsForPayout();
    const runVoucherRequest = useLatestRequestWithProgress();
    const eligibleVouchers = usePayoutButtonVouchers(vouchers, bankAccounts, 'products');

    useEffect(() => {
        runVoucherRequest((config) => voucherService.list({ type: 'regular', state: 'active' }, config), {
            onStart: () => setVouchers([]),
            onSuccess: (res) => setVouchers(res.data.data),
        });
    }, [runVoucherRequest, voucherService]);

    const openPayoutModal = () => {
        openModal((modal) => (
            <ModalVoucherPayout
                modal={modal}
                onCreated={() => navigateState(WebshopRoutes.PAYOUTS)}
                vouchers={eligibleVouchers}
            />
        ));
    };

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
