import React, { Fragment, useEffect, useRef } from 'react';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import { WebshopRoutes } from '../../../../modules/state_router/RouterBuilder';
import StateNavLink from '../../../../modules/state_router/StateNavLink';

export default function ReservationSuccess({ id, onClose }: { id: number; onClose: () => void }) {
    const translate = useTranslate();

    const heading = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        heading.current.focus();
    }, []);

    return (
        <Fragment>
            <div className="modal-body">
                <div className="modal-section text-center">
                    <div className="modal-section-icon modal-section-icon-success">
                        <em className="mdi mdi-check-circle-outline" aria-hidden="true" />
                    </div>

                    <h3 className="modal-section-title" tabIndex={-1} ref={heading} data-dusk="productReserveSuccess">
                        {translate('modal_reserve_product.success.title')}
                    </h3>

                    <div className="modal-section-description">
                        {translate('modal_reserve_product.success.description')}
                    </div>
                </div>
            </div>

            <div className="modal-footer flex-gap-lg">
                <button className="button button-sm button-light" type="button" onClick={onClose}>
                    {translate('modal_reserve_product.success.close')}
                </button>

                <StateNavLink
                    className="button button-sm button-primary"
                    name={WebshopRoutes.RESERVATION}
                    params={{ id }}
                    onClick={onClose}
                    dataDusk="btnReservationFinish">
                    {translate('modal_reserve_product.buttons.go_to_reservation')}
                </StateNavLink>
            </div>
        </Fragment>
    );
}
