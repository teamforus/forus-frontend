import Media from './Media';
import Tag from './Tag';
import BusinessType from './BusinessType';
import ReservationField from './ReservationField';
import Office from './Office';
import Employee from './Employee';

export enum Permission {
    MANAGE_ORGANIZATION = 'manage_organization',
    MANAGE_FUNDS = 'manage_funds',
    MANAGE_FUND_TEXTS = 'manage_fund_texts',
    MANAGE_PROVIDERS = 'manage_providers',
    MANAGE_PROVIDER_FUNDS = 'manage_provider_funds',
    MANAGE_PRODUCTS = 'manage_products',
    MANAGE_OFFICES = 'manage_offices',
    MANAGE_VALIDATORS = 'manage_validators',
    MANAGE_EMPLOYEES = 'manage_employees',
    MANAGE_VOUCHERS = 'manage_vouchers',
    VIEW_VOUCHERS = 'view_vouchers',
    MANAGE_IMPLEMENTATION = 'manage_implementation',
    MANAGE_IMPLEMENTATION_CMS = 'manage_implementation_cms',
    MANAGE_IMPLEMENTATION_NOTIFICATIONS = 'manage_implementation_notifications',
    MANAGE_BANK_CONNECTIONS = 'manage_bank_connections',
    MANAGE_TRANSACTION_BULKS = 'manage_transaction_bulks',
    MANAGE_REIMBURSEMENTS = 'manage_reimbursements',
    VIEW_FINANCES = 'view_finances',
    VALIDATE_RECORDS = 'validate_records',
    SCAN_VOUCHERS = 'scan_vouchers',
    VIEW_FUNDS = 'view_funds',
    MAKE_DIRECT_PAYMENTS = 'make_direct_payments',
    MANAGE_BI_CONNECTION = 'manage_bi_connection',
    MANAGE_PAYMENT_METHODS = 'manage_payment_methods',
    VIEW_FUNDS_EXTRA_PAYMENTS = 'view_funds_extra_payments',
    MANAGE_PAYOUTS = 'manage_payouts',
    VIEW_IDENTITIES = 'view_identities',
    MANAGE_IDENTITIES = 'manage_identities',
}

export interface SponsorProviderOrganization extends Organization {
    funds: Array<{
        id: number;
        name: string;
        organization_id: number;
        fund_provider_id: number;
        fund_provider_state: string;
        fund_provider_state_locale: string;
    }>;
    products_count: number;
    last_activity_locale: string;
    offices: Array<Office>;
    employees: Array<Employee>;
}

export interface TranslationStats {
    total: {
        symbols: number;
        cost: string;
    };
    groups: Array<{
        name: string;
        symbols: number;
        costs: string;
        locales: Array<{
            name: string;
            symbols: number;
            costs: string;
        }>;
    }>;
}

export default interface Organization {
    id: number;
    funds: Array<{ id: number; name: string }>;
    identity_address: string;
    name: string;
    kvk: string;
    business_type_id: number;
    email_public: boolean;
    phone_public: boolean;
    website_public: boolean;
    description?: string;
    description_html?: string;
    reservation_phone: 'required' | 'optional' | 'no';
    reservation_address: 'required' | 'optional' | 'no';
    reservation_user_note: 'required' | 'optional' | 'no';
    reservation_birth_date: 'required' | 'optional' | 'no';
    reservation_note?: boolean;
    reservation_note_text?: string;
    reservation_allow_extra_payments: boolean;
    reservation_fields: Array<ReservationField>;
    email?: string;
    phone?: string;
    website?: string;
    iban?: string;
    btw?: string;
    bi_connection_auth_type: 'header' | 'disabled' | 'parameter';
    bi_connection_token: string;
    bi_connection_url: string;
    has_bank_connection: boolean;
    has_dcp?: boolean;
    manage_provider_products: boolean;
    backoffice_available: boolean;
    reservations_auto_accept: boolean;
    allow_custom_fund_notifications: boolean;
    validator_auto_accept_funds: boolean;
    reservations_enabled: boolean;
    is_sponsor: boolean;
    is_provider: boolean;
    is_validator: boolean;
    bsn_enabled: boolean;
    allow_provider_reservations_single: boolean;
    allow_provider_reservations_batch: boolean;
    allow_manual_bulk_processing: boolean;
    allow_fund_request_record_edit: boolean;
    allow_bi_connection: boolean;
    allow_identity_providers?: boolean;
    show_identity_provider_profile_status?: boolean;
    allow_identity_provider_employee_provisioning?: boolean;
    allow_identity_provider_requester_provisioning?: boolean;
    allow_physical_cards: boolean;
    allow_product_updates: boolean;
    auth_2fa_policy: 'optional' | 'required' | 'restrict_features';
    auth_2fa_remember_ip?: boolean;
    allow_pre_checks?: boolean;
    allow_payouts?: boolean;
    allow_profiles?: boolean;
    allow_requester_imports?: boolean;
    allow_voucher_passes?: boolean;
    allow_vouchers_from_profiles?: boolean;
    allow_profiles_create?: boolean;
    allow_profiles_relations?: boolean;
    allow_profiles_households?: boolean;
    allow_2fa_restrictions?: boolean;
    allow_prevalidation_requests?: boolean;
    allow_reservation_custom_fields: boolean;
    auth_2fa_funds_policy: 'optional' | 'required' | 'restrict_features';
    auth_2fa_funds_remember_ip: boolean;
    auth_2fa_funds_restrict_emails: boolean;
    auth_2fa_funds_restrict_auth_sessions: boolean;
    auth_2fa_funds_restrict_reimbursements: boolean;
    auth_2fa_restrict_bi_connections: boolean;
    tags: Array<Tag>;
    logo?: Media;
    business_type: BusinessType;
    permissions?: Array<Permission>;
    offices_count: number;
    offices: Array<Office>;
    can_checkout_passes?: boolean;
    can_view_provider_extra_payments?: boolean;
    allow_extra_payments_by_sponsor?: boolean;
    allow_provider_extra_payments?: boolean;
    can_receive_extra_payments?: boolean;
    contacts?: Array<{
        id?: number;
        type?: 'email';
        key?: string;
        value?: string;
        organization_id?: number;
    }>;
    allow_translations?: boolean;
    translations_enabled?: boolean;
    translations_monthly_limit?: number;
    translations_monthly_limit_max?: number;
    translations_weekly_limit?: number;
    translations_daily_limit?: number;
    translations_price_per_mill?: number;
    translations_languages?: Array<{
        id?: number;
        name?: string;
        locale?: string;
    }>;
    bank_statement_details?: {
        bank_transaction_id?: boolean;
        bank_transaction_date?: boolean;
        bank_transaction_time?: boolean;
        bank_reservation_number?: boolean;
        bank_reservation_first_name?: boolean;
        bank_reservation_last_name?: boolean;
        bank_reservation_invoice_number?: boolean;
        bank_branch_number?: boolean;
        bank_branch_id?: boolean;
        bank_branch_name?: boolean;
        bank_fund_name?: boolean;
        bank_note?: boolean;
        bank_separator?: string;
    };
    has_person_bsn_api?: boolean;
    implementations?: Array<{ id: number; name: string }>;
    allow_fund_product_limits?: boolean;
    tvs_configured?: boolean;
}
