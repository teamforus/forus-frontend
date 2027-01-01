import { useState } from 'react';
import useFormBuilder from '../../dashboard/hooks/useFormBuilder';
import useTranslate from '../../dashboard/hooks/useTranslate';
import { ResponseError } from '../../dashboard/props/ApiResponses';
import { useIdentityEmailsService } from '../../dashboard/services/IdentityEmailService';
import useAppConfigs from './useAppConfigs';

export default function useEmailSetup(target: string, pendingEmail = '') {
    const translate = useTranslate();
    const appConfigs = useAppConfigs();

    const identityEmailsService = useIdentityEmailsService();

    const [emailSubmitted, setEmailSubmitted] = useState(!!pendingEmail);

    const hasPrivacy = appConfigs?.show_privacy_checkbox && appConfigs?.pages.privacy;
    const hasTerms = appConfigs?.show_terms_checkbox && appConfigs?.pages.terms_and_conditions;

    const emailForm = useFormBuilder(
        {
            email: pendingEmail,
            privacy: false,
            terms: false,
        },
        (values) => {
            identityEmailsService
                .store(values.email, { target })
                .then(() => setEmailSubmitted(true))
                .catch((res: ResponseError) => {
                    const errors = res?.data?.errors;
                    const message =
                        res?.data?.message || translate('push.email_verification_auth_unknown_error.description');

                    emailForm.setErrors(errors?.email && res.status !== 429 ? errors : { email: [message] });
                })
                .finally(() => emailForm.setIsLocked(false));
        },
    );

    const disableSubmitBtn = (hasPrivacy && !emailForm.values.privacy) || (hasTerms && !emailForm.values.terms);

    return { emailForm, emailSubmitted, disableSubmitBtn, hasPrivacy, hasTerms };
}
