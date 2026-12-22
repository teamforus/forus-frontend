import React from 'react';
import { dateFormat, dateParse } from '../../../../../../dashboard/helpers/dates';
import useTranslate from '../../../../../../dashboard/hooks/useTranslate';
import type Product from '../../../../../props/models/Product';
import type { AddressType } from '../../../../elements/block-reservation-address/BlockReservationAddress';
import FileUploader from '../../../../elements/file-uploader/FileUploader';
import type { ReservationDraft } from '../../helpers/reservationFields';

export default function ReservationConfirmation({
    product,
    draft,
    address,
}: {
    product: Product;
    draft: ReservationDraft;
    address?: AddressType;
}) {
    const translate = useTranslate();

    const { reservation } = product;

    const rows: [string, string, React.ReactNode, boolean?][] = [
        ['first_name', translate('modal_reserve_product.fill_notes.labels.first_name'), draft.first_name],
        ['last_name', translate('modal_reserve_product.fill_notes.labels.last_name'), draft.last_name],
    ];

    if (reservation.phone !== 'no') {
        rows.push(['phone', translate('modal_reserve_product.fill_notes.labels.phone'), draft.phone]);
    }

    if (reservation.birth_date !== 'no' && !draft.skip_birth_date) {
        rows.push([
            'birth_date',
            translate('modal_reserve_product.fill_notes.labels.birth_date'),
            dateFormat(dateParse(draft.birth_date), 'dd-MM-yyyy'),
        ]);
    }

    for (const field of reservation.fields.filter((field) => field.fillable_by === 'requester')) {
        const value = draft.custom_fields[field.id];

        if (Array.isArray(value)) {
            rows.push([
                `customField${field.id}`,
                field.label,
                value.length ? (
                    <FileUploader
                        type="product_reservation_custom_field"
                        template="compact"
                        files={value}
                        readOnly
                        hideDownloadButton
                    />
                ) : null,
                true,
            ]);
        } else {
            rows.push([`customField${field.id}`, field.label, value]);
        }
    }

    if (reservation.address !== 'no' && !draft.skipAddress && address && Object.values(address).some(Boolean)) {
        const street = [address.street, address.house_number, address.house_number_addition].filter(Boolean).join(' ');

        rows.push([
            'address',
            translate('modal_reserve_product.fill_notes.labels.address'),
            [street, address.postal_code, address.city].filter(Boolean).join(', '),
            true,
        ]);
    }

    if (draft.user_note && reservation.note !== 'no') {
        rows.push(['user_note', translate('modal_reserve_product.fill_notes.labels.notes'), draft.user_note, true]);
    }

    return (
        <div className="reservation-overview">
            <section className="overview-list">
                <h4 className="reservation-details-title">
                    {translate('modal_reserve_product.summary.shared_details')}
                </h4>

                {rows.map(
                    ([key, label, value, full], index) =>
                        value && (
                            <dl key={index} className={full ? 'overview-item overview-item-full' : 'overview-item'}>
                                <dt className="overview-item-label">{label}</dt>
                                <dd className="overview-item-value" data-dusk={`reservationSummary_${key}`}>
                                    {value}
                                </dd>
                            </dl>
                        ),
                )}
            </section>
        </div>
    );
}
