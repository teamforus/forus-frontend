import React, { useId } from 'react';
import SelectControl from '../../../../../../dashboard/components/elements/select-control/SelectControl';
import useTranslate from '../../../../../../dashboard/hooks/useTranslate';
import type { ProductReservationAddress } from '../../../../../props/models/ProductReservationOptions';
import BlockInfoBox from '../../../../elements/block-info-box/BlockInfoBox';

export default function ReservationAddressPicker({
    addresses,
    address,
    onChange,
}: {
    addresses: ProductReservationAddress[];
    address?: ProductReservationAddress;
    onChange: (type: ProductReservationAddress['type']) => void;
}) {
    const id = useId();
    const translate = useTranslate();

    if (!address) {
        return <BlockInfoBox>{translate('modal_reserve_product.no_holder_address')}</BlockInfoBox>;
    }

    const labels = {
        registered: translate('modal_reserve_product.registered_address'),
        postal: translate('modal_reserve_product.postal_address'),
    };

    return (
        <div className="block block-reservation-address form form-compact">
            {addresses.length > 1 && (
                <div className="address-form">
                    <label id={id + '-label'} className="form-label" htmlFor={id}>
                        {translate('modal_reserve_product.holder_address')}
                    </label>

                    <SelectControl
                        dusk="reservationAddressType"
                        id={id}
                        ariaLabelledby={id + '-label'}
                        propKey="type"
                        options={addresses.map(({ type }) => ({
                            type,
                            name: labels[type],
                            dataDusk: `reservationAddressOption_${type}`,
                        }))}
                        value={address.type}
                        onChange={onChange}
                    />
                </div>
            )}

            <div className="address-overview address-overview-profile" aria-live="polite">
                <div className="address-overview-row">
                    <div className="address-overview-icon">
                        <em className="mdi mdi-map-marker-radius-outline" aria-hidden="true" />
                    </div>

                    <div className="address-overview-details">
                        <div className="address-overview-details-title">{labels[address.type]}</div>

                        <div
                            className="address-overview-details-subtitle"
                            data-dusk={`reservationAddressPreview_${address.type}`}>
                            {[address.street, address.house_number, address.house_number_addition]
                                .filter(Boolean)
                                .join(' ')}
                            , {address.postal_code} {address.city}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
