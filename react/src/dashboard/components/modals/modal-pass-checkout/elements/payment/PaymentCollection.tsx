import React, { useEffect, useId, useState } from 'react';
import useLatestRequest from '../../../../../hooks/useLatestRequest';
import usePushApiError from '../../../../../hooks/usePushApiError';
import useTranslate from '../../../../../hooks/useTranslate';
import { ResponseError } from '../../../../../props/ApiResponses';
import { CheckoutPaymentMethod } from '../../../../../props/models/PassCheckout';
import usePassCheckoutService from '../../../../../services/PassCheckoutService';
import FormBuilder from '../../../../../types/FormBuilder';
import CheckboxControl from '../../../../elements/forms/controls/CheckboxControl';
import FormGroup from '../../../../elements/forms/elements/FormGroup';
import FormPane from '../../../../elements/forms/elements/FormPane';
import SelectControl from '../../../../elements/select-control/SelectControl';
import type { PaymentAmounts, PaymentConfirmation } from '../../types';

export default function PaymentCollection({
    collection,
    form,
}: {
    collection: NonNullable<PaymentAmounts['collection']>;
    form: FormBuilder<PaymentConfirmation>;
}) {
    const methodLabelId = useId();
    const translate = useTranslate();
    const pushApiError = usePushApiError();
    const runLatestRequest = useLatestRequest();

    const passCheckoutService = usePassCheckoutService();

    const [methods, setMethods] = useState<CheckoutPaymentMethod[] | null>(null);

    const { method, received } = form.values;
    const isExternal = collection.type === 'external';

    useEffect(() => {
        runLatestRequest((config) => passCheckoutService.listPaymentMethods(config), {
            onSuccess: (res) => setMethods(res.data.data),
            onError: (err: ResponseError) => {
                setMethods([]);
                pushApiError(err);
            },
        });
    }, [passCheckoutService, pushApiError, runLatestRequest]);

    return (
        <FormPane title={translate(`modals.modal_pass_checkout.${collection.type}`)}>
            <FormGroup
                required
                label={<span id={methodLabelId}>{translate('modals.modal_pass_checkout.method')}</span>}
                error={
                    isExternal ? form.errors.amount_external_payment_method : form.errors.amount_extra_payment_method
                }
                input={(id) => (
                    <SelectControl
                        id={id}
                        ariaLabelledby={methodLabelId}
                        dusk="passCheckoutMethod"
                        options={methods || []}
                        value={method}
                        disabled={form.isLocked || !methods?.length}
                        placeholder={
                            methods
                                ? translate('modals.modal_pass_checkout.choose_method')
                                : translate('modals.modal_pass_checkout.loading_methods')
                        }
                        onChange={(method: CheckoutPaymentMethod) => {
                            form.setErrors({});
                            form.update({ method, received: false });
                        }}
                    />
                )}
            />

            <CheckboxControl
                dusk="passCheckoutReceived"
                checked={received}
                disabled={form.isLocked || !method}
                title={translate(
                    isExternal ? 'modals.modal_pass_checkout.received_external' : 'modals.modal_pass_checkout.received',
                    { amount: collection.amount },
                )}
                onChange={(event) => form.update({ received: event.target.checked })}
            />
        </FormPane>
    );
}
