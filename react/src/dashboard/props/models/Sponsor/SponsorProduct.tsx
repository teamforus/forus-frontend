import Office from '../Office';
import type { ProductPaymentSource } from '../ProductPayment';
import Organization from '../Organization';
import Media from '../Media';
import ProductCategory from '../ProductCategory';
import FundProviderChat from '../FundProviderChat';
import type { ProductPriceType, ReservationPolicy, ReservationToggle } from '../../../../props/models/BaseProduct';
import type {
    ProductDiscountDisplay,
    ProductUserDiscount,
    ReservationFieldRequirement,
    ReservationNoteMode,
} from '../Product';

export interface DealHistoryItem {
    id: number;
    amount?: string;
    amount_locale?: string;
    amount_identity?: string | null;
    amount_identity_locale?: string | null;
    limit_total?: number;
    limit_total_unlimited?: boolean;
    limit_per_identity?: number;
    limit_per_identity_unlimited?: boolean;
    voucher_transactions_count?: number;
    product_reservations_pending_count?: number;
    active: boolean;
    product_id: number;
    expire_at?: string;
    expire_at_locale?: string;
    created_at?: string;
    created_at_locale?: string;
    updated_at?: string;
    updated_at_locale?: string;
    payment_type?: 'budget' | 'subsidy';
    payment_type_locale?: string;
    payment_source: ProductPaymentSource;
    allow_scanning: 1 | 0;
}

export interface SponsorProductHistoryItem {
    id: number;
    fields?: { [key: string]: { from?: string; to?: string } };
    created_at: string;
    created_at_locale: string;
}

export interface SponsorProductFundItem {
    id: number;
    name: string;
    type: string;
    type_locale: string;
    state: 'approved' | 'pending' | 'not_applied';
    state_locale: 'Goedgekeurd' | 'In behandeling';
    implementation?: { id: number; name: string };
    organization_id: number;
    fund_provider_id?: number;
    excluded: boolean;
    organization_name: string;
    logo: Media;
    url?: string;
    url_product?: string;
}

export default interface SponsorProduct {
    user_discount: ProductUserDiscount | null;
    price_original: string | null;
    price_discounted: boolean;
    price_discount_display: ProductDiscountDisplay;
    id: number;
    name: string;
    description: string;
    description_html: string;
    product_category_id: number;
    sold_out: boolean;
    organization_id: number;
    qr_enabled: boolean;
    reservation_enabled: boolean;
    reservation_policy: ReservationPolicy;
    alternative_text?: string;
    photos?: Media[];
    price: string;
    price_locale: string;
    organization: Organization;
    total_amount: number;
    unlimited_stock: boolean;
    reserved_amount: number;
    sold_amount: number;
    stock_amount?: number;
    expire_at: string;
    expire_at_locale: string;
    expired: boolean;
    deleted: boolean;
    funds?: Array<SponsorProductFundItem>;
    offices: Array<Office>;
    product_category: ProductCategory;
    bookmarked: boolean;
    price_type: ProductPriceType;
    price_discount: string;
    price_discount_locale: string;
    reservation_fields_enabled?: boolean;
    reservation_phone: ReservationFieldRequirement;
    reservation_address: ReservationFieldRequirement;
    reservation_birth_date: ReservationFieldRequirement;
    reservation_note: ReservationNoteMode;
    reservation_note_text: string;
    reservation_extra_payments: ReservationToggle;
    reservation_fields_config?: ReservationToggle;
    sponsor_organization_id?: number;
    sponsor_organization?: {
        id: number;
        name: string;
    };
    monitored_history?: Array<SponsorProductHistoryItem>;
    fund_provider_product_chat?: FundProviderChat;
    default_payment_source: ProductPaymentSource;
    deals_history?: Array<DealHistoryItem>;
    is_available?: boolean;
    monitored_changes_count?: number;
    ean?: string;
    sku?: string;
    updated_at?: string;
    updated_at_locale?: string;
    deleted_at?: string;
    deleted_at_locale?: string;
    created_at?: string;
    created_at_locale?: string;
    last_monitored_changed_at?: string;
    last_monitored_changed_at_locale?: string;
    info_duration?: string;
    info_when?: string;
    info_where?: string;
    info_more_info?: string;
    info_attention?: string;
}
