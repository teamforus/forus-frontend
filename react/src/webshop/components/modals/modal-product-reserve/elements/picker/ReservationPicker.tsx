import React, { Fragment } from 'react';
import classNames from 'classnames';
import useTranslate from '../../../../../../dashboard/hooks/useTranslate';
import { WebshopRoutes } from '../../../../../modules/state_router/RouterBuilder';
import type { default as Product, ProductFund } from '../../../../../props/models/Product';
import type {
    ProductReservationPassOption,
    ProductReservationVoucherOption,
} from '../../../../../props/models/ProductReservationOptions';
import type { ReservationSelection } from '../../helpers/reservationSelection';
import { Step } from '../../helpers/reservationSteps';
import ReservationPassPicker, { SelectedPass } from './ReservationPassPicker';
import ReservationStepHeader from '../ReservationStepHeader';
import ReservationVoucherPicker from './ReservationVoucherPicker';

export default function ReservationPicker({
    product,
    steps,
    routes,
    selection,
    passes,
    pass,
    vouchers,
    funds,
    onSelect,
    onChangePass,
    onClose,
}: {
    product: Product;
    steps: Step[];
    routes: WebshopRoutes[];
    selection: ReservationSelection;
    passes: ProductReservationPassOption[];
    pass: ProductReservationPassOption | null;
    vouchers: ProductReservationVoucherOption[];
    funds: Map<number, ProductFund>;
    onSelect: (selection: ReservationSelection) => void;
    onChangePass: () => void;
    onClose: () => void;
}) {
    const translate = useTranslate();
    const viaPass = selection.route === WebshopRoutes.VOUCHER_PASSES;
    const choosingPass = viaPass && !pass;

    return (
        <Fragment>
            <div className="modal-body">
                <ReservationStepHeader
                    step={choosingPass ? Step.Pass : Step.Voucher}
                    steps={steps}
                    product={product}
                    vouchers={vouchers}
                    shared={pass?.access_type === 'shared'}>
                    {routes.length > 1 && (
                        <div className="block block-label-tabs block-label-tabs-underline">
                            <div className="label-tab-set" data-dusk="reservationTabs">
                                {routes.map((route) => (
                                    <button
                                        key={route}
                                        type="button"
                                        aria-pressed={selection.route === route}
                                        data-dusk={
                                            route === WebshopRoutes.VOUCHER_PASSES
                                                ? 'reserveViaPass'
                                                : 'reserveViaVoucher'
                                        }
                                        className={classNames('label-tab', selection.route === route && 'active')}
                                        onClick={() => selection.route !== route && onSelect({ route })}>
                                        {route === WebshopRoutes.VOUCHER_PASSES
                                            ? translate('modal_reserve_product.use_pass')
                                            : translate('modal_reserve_product.use_voucher')}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </ReservationStepHeader>

                <div className="modal-section reservation-picker-content">
                    {choosingPass ? (
                        <ReservationPassPicker
                            passes={passes}
                            onSelect={(passId) => onSelect({ route: selection.route, passId })}
                        />
                    ) : (
                        <Fragment>
                            {pass && <SelectedPass pass={pass} onChange={onChangePass} />}

                            <ReservationVoucherPicker
                                viaPass={viaPass}
                                funds={funds}
                                vouchers={vouchers}
                                onSelect={(voucherId) => onSelect({ ...selection, voucherId })}
                            />
                        </Fragment>
                    )}
                </div>
            </div>

            <div className="modal-footer">
                <div className="button-group">
                    <button
                        type="button"
                        className="button button-light button-sm"
                        onClick={pass ? onChangePass : onClose}>
                        {pass
                            ? translate('modal_reserve_product.buttons.back')
                            : translate('modal_reserve_product.close')}
                    </button>
                </div>
            </div>
        </Fragment>
    );
}
