import React, { useState } from 'react';
import UIControlCheckbox from '../../../../../../dashboard/components/elements/forms/ui-controls/UIControlCheckbox';
import useTranslate from '../../../../../../dashboard/hooks/useTranslate';
import type { ResponseErrorData } from '../../../../../../dashboard/props/ApiResponses';
import BlockReservationAddress, {
    type AddressType,
} from '../../../../elements/block-reservation-address/BlockReservationAddress';
import { hasCompleteAddress } from '../../helpers/reservationFields';

export default function ReservationAddressForm({
    address,
    onChange,
    errors,
    canUseProfile,
    hasProfileAddress,
    optional,
    shared,
    saveAddress,
    onSaveChange,
}: {
    address?: AddressType;
    onChange: (address: AddressType) => void;
    errors: ResponseErrorData;
    canUseProfile: boolean;
    hasProfileAddress?: boolean;
    optional: boolean;
    shared: boolean;
    saveAddress: boolean;
    onSaveChange: (save: boolean) => void;
}) {
    const translate = useTranslate();

    const [editing, setEditing] = useState(false);
    const [original, setOriginal] = useState<AddressType>();

    const showFields = !canUseProfile || editing || !hasCompleteAddress(address) || Object.keys(errors).length > 0;

    return (
        <div className="block block-reservation-address form form-compact" data-dusk="productReserveAddress">
            <BlockReservationAddress
                preview={showFields ? original : address}
                values={address ?? {}}
                errors={errors}
                editing={showFields}
                optional={optional}
                shared={shared}
                onEdit={() => {
                    setOriginal(address);
                    setEditing(true);
                }}
                onUpdate={(patch) => {
                    setEditing(true);
                    onChange({ ...address, ...patch });
                }}
            />

            {showFields && canUseProfile && (
                <div className="address-actions address-actions-centered" data-dusk="productReserveAddressActions">
                    <UIControlCheckbox
                        dataDusk="reservationSaveAddress"
                        className="flex-grow"
                        label={
                            hasProfileAddress
                                ? translate('modal_reserve_product.update_address')
                                : translate('modal_reserve_product.save_address')
                        }
                        checked={saveAddress}
                        onChangeValue={onSaveChange}
                        slim
                    />

                    <button
                        type="button"
                        className="button button-text button-text-primary button-sm"
                        data-dusk="productReserveAddressFormClear"
                        disabled={!Object.values(address ?? {}).some(Boolean)}
                        onClick={() => {
                            onChange({});
                            onSaveChange(false);
                        }}>
                        <em className="mdi mdi-close icon-start" aria-hidden="true" />
                        {translate('modal_reserve_product.clear_address')}
                    </button>

                    {original && (
                        <button
                            type="button"
                            className="button button-light button-sm"
                            data-dusk="reservationCancelAddressEdit"
                            onClick={() => {
                                onChange(original);
                                onSaveChange(false);
                                setEditing(false);
                                setOriginal(undefined);
                            }}>
                            {translate('modal_reserve_product.buttons.cancel')}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
