import React, { useId, useState } from 'react';
import classNames from 'classnames';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import type { ModalState } from '../../../../dashboard/modules/modals/context/ModalContext';
import useAppConfigs from '../../../hooks/useAppConfigs';
import useAuthIdentity from '../../../hooks/useAuthIdentity';
import { walletRoutesForMode } from '../../../hooks/useWalletRoutes';
import { useNavigateState } from '../../../modules/state_router/Router';
import { WebshopRoutes } from '../../../modules/state_router/RouterBuilder';
import type Product from '../../../props/models/Product';
import type ProductReservationOptions from '../../../props/models/ProductReservationOptions';
import ReservationEmailSetup from './elements/ReservationEmailSetup';
import ReservationForm from './elements/form/ReservationForm';
import ReservationIncompleteProfile from './elements/ReservationIncompleteProfile';
import ReservationPicker from './elements/picker/ReservationPicker';
import ReservationSuccess from './elements/ReservationSuccess';
import type { ReservationDraft } from './helpers/reservationFields';
import {
    availableReservationRoutes,
    resolveRefreshedSelection,
    type ReservationSelection,
} from './helpers/reservationSelection';
import { reservationSteps } from './helpers/reservationSteps';

export default function ModalProductReserve({
    modal,
    product,
    options: initialOptions,
    loadOptions,
    onProductChanged,
}: {
    modal: ModalState;
    product: Product;
    options: ProductReservationOptions;
    onProductChanged: () => void;
    loadOptions: (onLoaded?: (options: ProductReservationOptions) => void, onError?: () => void) => void;
}) {
    const titleId = useId();
    const translate = useTranslate();
    const identity = useAuthIdentity();
    const navigateState = useNavigateState();
    const reservationRoutes = walletRoutesForMode(useAppConfigs()?.webshop_reservation_mode);

    const [refreshing, setRefreshing] = useState(false);
    const [options, setOptions] = useState(initialOptions);
    const [setupEmail, setSetupEmail] = useState(!identity?.email);
    const [reservationId, setReservationId] = useState<number>(null);

    const routes = availableReservationRoutes(reservationRoutes, options);
    const [selection, setSelection] = useState<ReservationSelection>({ route: routes[0] });

    const viaPass = selection.route === WebshopRoutes.VOUCHER_PASSES;
    const pass = viaPass ? options.passes.find((item) => item.id === selection.passId) : null;
    const voucherIds = viaPass ? pass?.voucher_ids || [] : options.direct_voucher_ids;

    const funds = new Map(product.funds.map((fund) => [fund.id, fund]));
    const vouchersById = new Map(options.vouchers.map((item) => [item.id, item]));
    const vouchers = voucherIds.map((id) => vouchersById.get(id)).filter(Boolean);
    const voucher = vouchers.find((item) => item.id === selection.voucherId);

    const steps = reservationSteps(product.reservation, viaPass);

    const changePass = () => {
        return setSelection({ route: WebshopRoutes.VOUCHER_PASSES });
    };

    const refreshSelection = (draft: ReservationDraft) => {
        setRefreshing(true);

        loadOptions((updated) => {
            const paths = availableReservationRoutes(reservationRoutes, updated);

            if (!paths.length) {
                modal.close();
                return;
            }

            setOptions(updated);
            setSelection(resolveRefreshedSelection(selection, draft, pass, updated, paths));
            setRefreshing(false);
        }, modal.close);
    };

    const handleBooked = (id: number, checkoutUrl?: string) => {
        if (checkoutUrl) {
            setRefreshing(true);
            loadOptions(modal.close, modal.close);
            window.location.assign(checkoutUrl);
            return;
        }

        setReservationId(id);
        loadOptions();
    };

    const addEmail = () => {
        navigateState(WebshopRoutes.IDENTITY_EMAILS);
        modal.close();
    };

    const renderContent = () => {
        if (reservationId) {
            return <ReservationSuccess id={reservationId} onClose={modal.close} />;
        }

        if (refreshing) {
            return (
                <div className="modal-body" aria-busy="true">
                    <div className="modal-section" role="status">
                        {translate('modal_reserve_product.buttons.processing')}
                    </div>
                </div>
            );
        }

        if (setupEmail) {
            return (
                <ReservationEmailSetup
                    product={product}
                    steps={steps}
                    onAddEmail={addEmail}
                    onSkip={() => setSetupEmail(false)}
                    onClose={modal.close}
                />
            );
        }

        if (voucher && pass?.profile_incomplete) {
            return (
                <ReservationIncompleteProfile
                    product={product}
                    steps={steps}
                    sponsorName={voucher.issuer_name}
                    onChangePass={changePass}
                    onBack={() => setSelection({ route: selection.route, passId: pass.id })}
                    onClose={modal.close}
                />
            );
        }

        if (voucher) {
            return (
                <ReservationForm
                    steps={steps}
                    product={product}
                    pass={pass}
                    voucher={voucher}
                    fund={funds.get(voucher.fund_id)}
                    draft={selection.draft}
                    onBack={(draft) => setSelection({ route: selection.route, passId: pass?.id, draft })}
                    onRefresh={refreshSelection}
                    onProductChanged={onProductChanged}
                    onBooked={handleBooked}
                    modal={modal}
                />
            );
        }

        return (
            <ReservationPicker
                product={product}
                steps={steps}
                routes={routes}
                selection={selection}
                passes={options.passes}
                pass={pass}
                vouchers={vouchers}
                funds={funds}
                onSelect={setSelection}
                onChangePass={changePass}
                onClose={modal.close}
            />
        );
    };

    return (
        <div
            className={classNames('modal', 'modal-product-reserve', 'modal-reservation-picker', 'modal-animated', {
                'modal-loaded': !modal.loading,
            })}
            role="dialog"
            data-dusk="modalProductReserve"
            aria-modal="true"
            aria-labelledby={titleId}>
            <div className="modal-backdrop" onClick={modal.close} />

            <div className="modal-window">
                <button
                    type="button"
                    className="modal-close mdi mdi-close"
                    data-dusk="closeModalButton"
                    onClick={modal.close}
                    aria-label={translate('modal_reserve_product.close')}
                />

                <div className="modal-header">
                    <h2 className="modal-header-title" id={titleId}>
                        {translate('modal_reserve_product.header.title')}
                    </h2>
                </div>

                {renderContent()}
            </div>
        </div>
    );
}
