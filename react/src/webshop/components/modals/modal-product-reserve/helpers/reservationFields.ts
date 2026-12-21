import type FileModel from '../../../../../dashboard/props/models/File';
import type Product from '../../../../props/models/Product';
import type {
    ProductReservationAddress,
    ProductReservationPassOption,
    ProductReservationQuote,
} from '../../../../props/models/ProductReservationOptions';
import type { AddressType } from '../../../elements/block-reservation-address/BlockReservationAddress';

export type ReservationDraft = {
    voucher_id: number;
    pass_id?: number;
    first_name: string;
    last_name: string;
    phone?: string;
    birth_date?: string;
    skip_birth_date?: boolean;
    user_note?: string;
    custom_fields: Record<number, string | FileModel[]>;
    address?: AddressType;
    address_type?: ProductReservationAddress['type'];
    hasProfileAddress?: boolean;
    skipAddress?: boolean;
};

export function createReservationDraft(
    reservation: Product['reservation'],
    voucherId: number,
    pass: ProductReservationPassOption | null,
    profileLocked: boolean,
    previous?: ReservationDraft,
): ReservationDraft {
    const saved = previous?.voucher_id === voucherId && previous.pass_id === pass?.id ? previous : undefined;

    if (saved && !profileLocked) {
        return saved;
    }

    return {
        voucher_id: voucherId,
        custom_fields: {},
        ...saved,
        ...(pass && { pass_id: pass.id }),
        first_name: pass?.first_name ?? '',
        last_name: pass?.last_name ?? '',
        birth_date: reservation.birth_date !== 'no' ? pass?.owner_birth_date : undefined,
        address_type: profileLocked ? (saved?.address_type ?? pass.addresses[0]?.type) : undefined,
    };
}

export function hasCompleteAddress(address?: AddressType): boolean {
    return !!(address?.street && address.house_number && address.postal_code && address.city);
}

export function reservationFields(
    product: Product,
    draft: ReservationDraft,
    profileLocked: boolean,
    deferNote = false,
) {
    const { reservation } = product;

    const customFields = Object.fromEntries(
        Object.entries(draft.custom_fields).map(([id, value]) => [
            id,
            Array.isArray(value) ? value.map((file) => file.uid) : value,
        ]),
    );

    return {
        product_id: product.id,
        voucher_id: draft.voucher_id,
        ...(draft.pass_id && { pass_id: draft.pass_id }),
        ...(!profileLocked && { first_name: draft.first_name, last_name: draft.last_name }),
        ...(reservation.phone !== 'no' && { phone: draft.phone }),
        ...(!profileLocked && reservation.birth_date !== 'no' && { birth_date: draft.birth_date }),
        ...(profileLocked &&
            reservation.birth_date === 'optional' &&
            draft.skip_birth_date && { skip_birth_date: true }),
        ...(reservation.note !== 'no' && (deferNote ? { user_note_skip: true } : { user_note: draft.user_note })),
        custom_fields: customFields,
    };
}

export function reservationPayload(
    product: Product,
    draft: ReservationDraft,
    profileLocked: boolean,
    quote: ProductReservationQuote,
) {
    return {
        ...reservationFields(product, draft, profileLocked),
        ...(product.reservation.address !== 'no' &&
            !draft.skipAddress &&
            (profileLocked ? { address_type: draft.address_type } : draft.address)),
        quote,
    };
}
