import React from 'react';
import useOpenModal from '../../../hooks/useOpenModal';
import useTranslate from '../../../hooks/useTranslate';
import ModalPassCheckout, { PassCheckoutProps } from './ModalPassCheckout';

export default function PassCheckoutButton(props: PassCheckoutProps) {
    const openModal = useOpenModal();
    const translate = useTranslate();

    return (
        <button
            type="button"
            data-dusk="passCheckoutButton"
            className="button button-primary button-sm"
            aria-haspopup="dialog"
            onClick={({ currentTarget }) =>
                openModal((modal) => <ModalPassCheckout modal={modal} {...props} />, {
                    onClosed: () => currentTarget.focus(),
                })
            }>
            <em className="mdi mdi-card-bulleted-outline icon-start" aria-hidden="true" />
            {translate('modals.modal_pass_checkout.buttons.enter_pass_number')}
        </button>
    );
}
