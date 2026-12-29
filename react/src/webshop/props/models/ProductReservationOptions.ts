import type { ProductPaymentSource } from '../../../dashboard/props/models/ProductPayment';
import type { ProductPriceType } from '../../../props/models/BaseProduct';
import type { AddressType } from '../../components/elements/block-reservation-address/BlockReservationAddress';
import type VoucherPass from './VoucherPass';

export interface ProductReservationQuote {
    price_type: ProductPriceType;
    price_discount: string | null;
    payment_source: ProductPaymentSource;
    checkout_price_required: boolean;
    price_user: string | null;
    amount_voucher: string | null;
    amount_extra: string | null;
    amount_external: string | null;
}

export interface ProductReservationVoucherOption {
    id: number;
    number: string;
    fund_id: number;
    issuer_name: string;
    amount_locale: string | null;
    remaining_uses: number | null;
    reservable_expire_at: string | null;
    reservable_expire_at_locale: string | null;
    quote: ProductReservationQuote;
}

export interface ProductReservationAddress extends Required<AddressType> {
    type: 'registered' | 'postal';
    house_number_addition: string | null;
}

export interface ProductReservationPassOption {
    id: number;
    access_type: VoucherPass['access_type'];
    label: string | null;
    code: string;
    first_name: string | null;
    last_name: string | null;
    owner_birth_date: string | null;
    owner_birth_date_locale: string | null;
    owner_municipality_code: string | null;
    style: VoucherPass['style'];
    voucher_ids: number[];
    profile_incomplete: boolean;
    addresses: ProductReservationAddress[];
}

export default interface ProductReservationOptions {
    vouchers: ProductReservationVoucherOption[];
    direct_voucher_ids: number[];
    passes: ProductReservationPassOption[];
}
