import React, { Fragment } from 'react';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import type Product from '../../../../props/models/Product';
import BlockInfoBox from '../../../elements/block-info-box/BlockInfoBox';
import { Step } from '../helpers/reservationSteps';
import ReservationStepHeader from './ReservationStepHeader';

export default function ReservationIncompleteProfile({
    product,
    steps,
    sponsorName,
    onChangePass,
    onBack,
    onClose,
}: {
    product: Product;
    steps: Step[];
    sponsorName: string;
    onChangePass: () => void;
    onBack: () => void;
    onClose: () => void;
}) {
    const translate = useTranslate();

    return (
        <Fragment>
            <div className="modal-body">
                <ReservationStepHeader step={Step.Selection} steps={steps} product={product} blocked />

                <div className="modal-section" role="alert" data-dusk="reservationProfileIncomplete">
                    <BlockInfoBox>
                        {translate('modal_reserve_product.profile_incomplete', {
                            sponsor: sponsorName,
                        })}
                    </BlockInfoBox>
                </div>
            </div>

            <div className="modal-footer">
                <button type="button" className="button button-light button-sm hide-sm" onClick={onClose}>
                    {translate('modal_reserve_product.close')}
                </button>

                <div className="flex flex-grow flex-end">
                    <button type="button" className="button button-light button-sm" onClick={onChangePass}>
                        {translate('modal_reserve_product.change_pass')}
                    </button>
                    <button
                        type="button"
                        className="button button-primary button-sm"
                        data-dusk="btnBack"
                        onClick={onBack}>
                        {translate('modal_reserve_product.buttons.back')}
                    </button>
                </div>
            </div>
        </Fragment>
    );
}
