import React, { useCallback, useEffect, useState } from 'react';
import classNames from 'classnames';
import { ModalState } from '../../modules/modals/context/ModalContext';
import Organization from '../../props/models/Organization';
import DemoTransaction from '../../props/models/DemoTransaction';
import useDemoTransactionService from '../../services/DemoTransactionService';
import usePushApiError from '../../hooks/usePushApiError';
import useAssetUrl from '../../hooks/useAssetUrl';
import AppLinks from '../elements/app-links/AppLinks';
import QrCode from '../elements/qr-code/QrCode';
import { makeQrCodeContent } from '../../helpers/utils';

export default function ModalProviderAppDownload({
    modal,
    organization,
    onAccepted,
}: {
    modal: ModalState;
    organization: Organization;
    onAccepted: () => void;
}) {
    const assetUrl = useAssetUrl();
    const pushApiError = usePushApiError();
    const demoTransactionService = useDemoTransactionService();

    const [transaction, setTransaction] = useState<DemoTransaction>(null);

    const token = transaction?.token;
    const state = transaction?.state;

    const makeTransaction = useCallback(() => {
        demoTransactionService
            .store({ organization_id: organization.id })
            .then((res) => setTransaction(res.data.data))
            .catch(pushApiError);
    }, [demoTransactionService, organization.id, pushApiError]);

    useEffect(() => {
        makeTransaction();
    }, [makeTransaction]);

    useEffect(() => {
        if (!token || state !== 'pending') {
            return;
        }

        const id = window.setInterval(() => {
            demoTransactionService.read(token).then((res) => setTransaction(res.data.data), console.error);
        }, 2000);

        return () => window.clearInterval(id);
    }, [demoTransactionService, token, state]);

    useEffect(() => {
        if (state === 'accepted') {
            onAccepted();
        }
    }, [state, onAccepted]);

    return (
        <div
            className={classNames(
                'modal',
                'modal-animated',
                'modal-provider-app-download',
                modal.loading && 'modal-loading',
            )}>
            <div className="modal-backdrop" onClick={modal.close} />

            <div className="modal-window">
                <a className="mdi mdi-close modal-close" aria-label="Sluiten" onClick={modal.close} role="button" />

                <div className="modal-header">Download de Forus Aanbieder app</div>

                <div className="modal-body">
                    <div className="modal-section">
                        {state === 'accepted' && (
                            <div className="block block-message">
                                <div className="message-title">De testbetaling is gelukt!</div>
                                <div className="message-details">
                                    Je kunt nu met de app betalingen ontvangen aan de kassa.
                                </div>
                            </div>
                        )}

                        {state === 'rejected' && (
                            <div className="block block-message">
                                <div className="message-title">De testbetaling is geweigerd</div>
                                <div className="message-details">
                                    Maak een nieuwe QR-code aan om het opnieuw te proberen.
                                </div>
                            </div>
                        )}

                        {state !== 'accepted' && state !== 'rejected' && (
                            <div className="app-download">
                                <div className="app-download-title">1. Download de app en log in</div>
                                <AppLinks />

                                <div className="app-download-title">2. Doe een testbetaling</div>
                                <div className="app-download-description">
                                    Scan de QR-code met de app en bevestig de testbetaling. Er wordt geen geld
                                    overgemaakt.
                                </div>

                                {token && (
                                    <QrCode
                                        logo={assetUrl('/assets/img/me-logo-react.png')}
                                        value={makeQrCodeContent('demo_voucher', token)}
                                    />
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div className="modal-footer text-center">
                    <button type="button" className="button button-default" onClick={modal.close}>
                        Sluiten
                    </button>

                    {state === 'rejected' && (
                        <button type="button" className="button button-primary" onClick={makeTransaction}>
                            Opnieuw proberen
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
