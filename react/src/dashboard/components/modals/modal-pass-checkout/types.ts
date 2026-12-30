import type {
    CheckoutPaymentMethod,
    PassBudgetVoucher,
    PassProduct,
    PassReservation,
    QuotedVoucher,
    ReservationQuote,
} from '../../../props/models/PassCheckout';
import type ProductCategory from '../../../props/models/ProductCategory';

export interface PaymentSplit {
    total: number;
    debit: number;
    extra: number;
}

export interface PaymentConfirmation {
    method: CheckoutPaymentMethod | null;
    received: boolean;
    note: string;
}

export type CheckoutPayment =
    | { type: 'budget'; voucher: PassBudgetVoucher; category: ProductCategory; split: PaymentSplit }
    | { type: 'product'; voucher: QuotedVoucher; product: PassProduct; checkoutPrice: string | null }
    | {
          type: 'reservation';
          reservation: PassReservation;
          pricing: { checkoutPrice: string; terms: ReservationQuote } | null;
      };

export interface PaymentAmounts {
    total: string | null;
    debit: string | null;
    collection: { type: 'external' | 'extra'; amount: string } | null;
}
