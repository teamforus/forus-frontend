import React, { useContext, useEffect, useState } from 'react';
import { orderBy } from 'lodash';
import { useSearchParams } from 'react-router';
import useOpenModal from '../../../../../dashboard/hooks/useOpenModal';
import { ModalState } from '../../../../../dashboard/modules/modals/context/ModalContext';
import { useIdentityEmailsService } from '../../../../../dashboard/services/IdentityEmailService';
import { authContext } from '../../../../contexts/AuthContext';
import useEmailSetupRequest from '../../../../hooks/useEmailSetupRequest';
import ModalEmailSetup from '../../../modals/ModalEmailSetup';

export default function useEmailSetupModal() {
    const openModal = useOpenModal();
    const emailSetup = useEmailSetupRequest();
    const [, setSearchParams] = useSearchParams();
    const { hasToken, identity, identity2FAState: auth2FA } = useContext(authContext);

    const identityEmailsService = useIdentityEmailsService();

    const [requestedAddress, setRequestedAddress] = useState<string>(null);

    const activeAddress = hasToken ? identity?.address : null;

    useEffect(() => {
        if (!emailSetup || (hasToken && (!identity || !auth2FA || (auth2FA.required && !auth2FA.confirmed)))) {
            return;
        }

        setSearchParams(
            (params) => {
                params.delete('email_setup');
                return params;
            },
            { replace: true },
        );

        if (hasToken && !identity.email && identity.can_manage_emails && !auth2FA.restrictions.emails.restricted) {
            setRequestedAddress(identity.address);
        }
    }, [auth2FA, emailSetup, hasToken, identity, setSearchParams]);

    useEffect(() => {
        if (!requestedAddress) {
            return;
        }

        if (requestedAddress !== activeAddress) {
            setRequestedAddress(null);
            return;
        }

        let cancelled = false;
        let modal: ModalState;

        identityEmailsService
            .list()
            .then((res) => {
                const emails = res.data.data;

                if (cancelled) {
                    return;
                }

                if (emails.some((email) => email.primary)) {
                    setRequestedAddress(null);
                    return;
                }

                const pending = emails.filter((email) => !email.verified);
                const pendingEmail = orderBy(pending, ['created_at', 'id'], ['desc', 'desc'])[0]?.email;

                modal = openModal((modal) => <ModalEmailSetup modal={modal} pendingEmail={pendingEmail} />, {
                    onClosed: () => {
                        modal = null;

                        if (!cancelled) {
                            setRequestedAddress(null);
                        }
                    },
                });
            })
            .catch((error) => {
                if (!cancelled) {
                    setRequestedAddress(null);
                    console.error(error);
                }
            });

        return () => {
            cancelled = true;
            modal?.close();
        };
    }, [activeAddress, identityEmailsService, openModal, requestedAddress]);
}
