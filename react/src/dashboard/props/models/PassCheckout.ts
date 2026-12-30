import type BaseProduct from '../../../props/models/BaseProduct';
import type BaseTransaction from '../../../props/models/BaseTransaction';
import type { ApiPaginationMetaDataProp } from '../ApiResponses';
import type Media from './Media';
import type { ProductPaymentSource } from './ProductPayment';

export interface PassCheckoutPage<T> {
    data: T[];
    meta: ApiPaginationMetaDataProp;
}

export interface PassCheckoutSummary {
    id: number;
    can_charge_amount: boolean;
    purchasable_products_count: number;
    redeemable_reservations_count: number;
}

export interface PassBudgetVoucher {
    id: number;
    fund: {
        id: number;
        name: string;
        organization_name: string;
    };
    balance: string | null;
    balance_locale: string | null;
}

export interface PassProduct extends Pick<BaseProduct, 'id' | 'name' | 'price_type' | 'price_locale'> {
    photo: Pick<Media, 'sizes'> | null;
    checkout_price_required: boolean;
}

export interface PassReservation {
    id: number;
    code: string;
    product_id: number;
    product_name: string;
    fund_organization_name: string;
    first_name: string | null;
    last_name: string | null;
    birth_date_locale: string | null;
    expire_at_locale: string | null;
    price_type: BaseProduct['price_type'];
    price_discount: string;
    checkout_price_required: boolean;
    payment_source: ProductPaymentSource;
    amount_external: string | null;
    amount_external_locale: string | null;
}

export interface PaymentQuote {
    payment_source: ProductPaymentSource;
    user_price: string;
    amount_voucher: string;
    amount_extra: string;
    amount_external: string | null;
}

export interface QuotedPayment extends PaymentQuote {
    quote: PaymentQuote;
    user_price_locale: string;
    amount_voucher_locale: string;
    amount_extra_locale: string;
    amount_external_locale: string | null;
}

export interface QuotedVoucher extends PassBudgetVoucher, QuotedPayment {
    type: 'regular' | 'product';
}

export interface ReservationQuote extends QuotedPayment {
    price_after_discount: string;
}

export interface CheckoutPaymentMethod {
    key: 'cash' | 'card' | 'other';
    name: string;
}

interface PassPaymentRequest {
    voucher_id: number;
    amount_extra_payment_method?: CheckoutPaymentMethod['key'];
    note?: string;
}

export interface BudgetPaymentRequest extends PassPaymentRequest {
    product_category_id: number;
    amount: string;
    amount_extra?: string;
}

export interface ProductPaymentRequest extends PassPaymentRequest {
    product_id: number;
    checkout_price?: string;
    quote: PaymentQuote;
    amount_external_payment_method?: CheckoutPaymentMethod['key'];
}

export type ReservationPaymentRequest = {
    reservation_id: number;
    amount_external_payment_method?: CheckoutPaymentMethod['key'];
    note?: string;
} & (
    | { checkout_price?: never; quote?: never; amount_extra_payment_method?: never }
    | { checkout_price: string; quote: PaymentQuote; amount_extra_payment_method?: CheckoutPaymentMethod['key'] }
);

export type CheckoutPaymentRequest = BudgetPaymentRequest | ProductPaymentRequest | ReservationPaymentRequest;

export interface CheckoutTransaction extends BaseTransaction {
    id: number;
    organization_id: number;
    amount: string;
    amount_locale: string;
    amount_extra: string;
    amount_extra_locale: string;
    amount_extra_payment_method: CheckoutPaymentMethod['key'] | null;
    amount_external_payment_method: CheckoutPaymentMethod['key'] | null;
    created_at_locale: string;
}
