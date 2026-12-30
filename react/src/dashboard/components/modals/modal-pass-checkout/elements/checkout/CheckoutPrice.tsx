import React from 'react';
import useTranslate from '../../../../../hooks/useTranslate';
import { ProductPriceType } from '../../../../../../props/models/BaseProduct';
import FormGroup from '../../../../elements/forms/elements/FormGroup';
import FormPane from '../../../../elements/forms/elements/FormPane';

export default function CheckoutPrice({
    priceType,
    value,
    error,
    onChange,
    disabled = false,
}: {
    priceType: ProductPriceType;
    value: string;
    error: string | string[];
    onChange: (value: string) => void;
    disabled?: boolean;
}) {
    const translate = useTranslate();

    const informational = priceType === 'informational';

    return (
        <FormPane title={translate('modals.modal_pass_checkout.price')}>
            <FormGroup
                required
                label={
                    informational
                        ? translate('modals.modal_pass_checkout.sale_price')
                        : translate('modals.modal_pass_checkout.original_price')
                }
                hint={
                    informational
                        ? translate('modals.modal_pass_checkout.sale_hint')
                        : translate('modals.modal_pass_checkout.discount_hint')
                }
                error={error}
                input={(id) => (
                    <input
                        id={id}
                        className="form-control"
                        type="text"
                        inputMode="decimal"
                        data-dusk="passCheckoutPrice"
                        autoComplete="off"
                        placeholder="0,00"
                        value={value}
                        disabled={disabled}
                        onChange={(event) => onChange(event.target.value)}
                    />
                )}
            />
        </FormPane>
    );
}
