import React, { Fragment } from 'react';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import type Product from '../../../../props/models/Product';
import { Step } from '../helpers/reservationSteps';
import ReservationStepHeader from './ReservationStepHeader';

export default function ReservationEmailSetup({
    product,
    steps,
    onAddEmail,
    onSkip,
    onClose,
}: {
    product: Product;
    steps: Step[];
    onAddEmail: () => void;
    onSkip: () => void;
    onClose: () => void;
}) {
    const translate = useTranslate();

    return (
        <Fragment>
            <div className="modal-body">
                <ReservationStepHeader step={Step.Email} steps={steps} product={product} />

                <div className="modal-section">
                    <div className="flex flex-center">
                        <button
                            type="button"
                            className="button button-primary button-sm"
                            data-dusk="reserveAddEmail"
                            onClick={onAddEmail}>
                            <em className="mdi mdi-open-in-new icon-start" aria-hidden="true" />
                            {translate('modal_reserve_product.add_email')}
                        </button>
                    </div>
                </div>
            </div>

            <div className="modal-footer flex-gap-lg">
                <div className="flex flex-grow">
                    <button type="button" className="button button-light button-sm" onClick={onClose}>
                        {translate('modal_reserve_product.cancel')}
                    </button>
                </div>

                <button
                    type="button"
                    className="button button-light button-sm"
                    data-dusk="reserveSkipEmailStep"
                    onClick={onSkip}>
                    {translate('modal_reserve_product.skip')}
                </button>
            </div>
        </Fragment>
    );
}
