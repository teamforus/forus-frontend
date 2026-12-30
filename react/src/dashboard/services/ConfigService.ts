import { ResponseSimple } from '../props/ApiResponses';
import { useState } from 'react';
import ApiRequestService from './ApiRequestService';
import Announcement from '../props/models/Announcement';
import Media from '../props/models/Media';
import ImplementationPage from '../../webshop/props/models/ImplementationPage';
import Language from '../props/models/Language';

export type AuthPageLoginOption = 'email' | 'digid' | 'qr' | 'entra';
export type WebshopWalletMode = 'vouchers_only' | 'passes_only' | 'both_vouchers_primary' | 'both_passes_primary';

export type AppConfigProp = {
    entra_dashboard_login_available: boolean;
    add_money: boolean;
    validationRequests: boolean;
    event_permissions: {
        bank_connection: Array<string>;
        voucher: Array<string>;
        employee: Array<string>;
        fund: Array<string>;
        organization: Array<string>;
        bi_connection: Array<string>;
        implementation: Array<string>;
        mollie_connection: Array<string>;
        identity_provider_connection: Array<string>;
        voucher_transaction_bulk: Array<string>;
    };
    organizations: {
        list: boolean;
        show: boolean;
        funds: {
            list: boolean;
            vouchers: {
                regular: boolean;
                products: boolean;
            };
            mustAcceptProducts: boolean;
            allowPrevalidations: boolean;
            allowValidationRequests: boolean;
            criteria: boolean;
            formula_products: boolean;
        };
        products: {
            list: boolean;
            hard_limit: number;
            soft_limit: number;
        };
    };
    files: {
        [key: string]: {
            source_extensions: Array<string>;
        };
    };
    media: {
        cms_media: {
            aspect_ratio: number;
            source_extensions: Array<string>;
            size: {
                thumbnail: [number, number, boolean];
                public: [number, number, boolean];
                original: [number, number, boolean];
            };
        };
        fund_logo: {
            aspect_ratio: number;
            source_extensions: Array<string>;
            size: {
                thumbnail: [number, number, boolean];
                large: [number, number, boolean];
                original: [number, number, boolean];
            };
        };
        office_photo: {
            aspect_ratio: number;
            source_extensions: Array<string>;
            size: {
                thumbnail: [number, number, boolean];
                large: [number, number, boolean];
                original: [number, number, boolean];
            };
        };
        product_photo: {
            aspect_ratio: number;
            source_extensions: Array<string>;
            size: {
                thumbnail: [number, number, boolean];
                small: [number, number, boolean];
                large: [number, number, boolean];
                original: [number, number, boolean];
            };
        };
        organization_logo: {
            aspect_ratio: number;
            source_extensions: Array<string>;
            size: {
                thumbnail: [number, number, boolean];
                large: [number, number, boolean];
                original: [number, number, boolean];
            };
        };
        implementation_banner: {
            aspect_ratio: number;
            source_extensions: Array<string>;
            size: {
                thumbnail: [number, number, boolean];
                medium: [number, number, boolean];
                large: [number, number, boolean];
                original: [number, number, boolean];
            };
        };
        reimbursement_file_preview: {
            aspect_ratio: number;
            source_extensions: Array<string>;
            size: {
                thumbnail: [number, number, boolean];
                original: [number, number, boolean];
            };
        };
        email_logo: {
            aspect_ratio: number;
            source_extensions: Array<string>;
            size: {
                thumbnail: [number, number, boolean];
                large: [number, number, boolean];
                original: [number, number, boolean];
            };
        };
        implementation_block_media: {
            aspect_ratio: number;
            source_extensions: Array<string>;
            size: {
                thumbnail: [number, number, boolean];
                public: [number, number, boolean];
                large: [number, number, boolean];
                original: [number, number, boolean];
            };
        };
        [key: string]: {
            aspect_ratio: number;
            source_extensions: Array<string>;
            size: {
                [key: string]: [number, number, boolean];
            };
        };
    };
    has_internal_funds: boolean;
    has_reimbursements: boolean;
    has_physical_cards: boolean;
    has_payouts: boolean;
    has_provider_sign_up?: boolean;
    has_funds_accepting_requests?: boolean;
    announcements: Array<Announcement>;
    auth_page?: {
        title: string;
        login_title: string;
        login_options: Array<AuthPageLoginOption>;
        info_enabled: boolean;
        info_title: string;
        info_description: string;
        info_description_html: string;
    };
    digid: boolean;
    digid_tvs: boolean;
    digid_tvs_organizations: Array<{ id: number; name: string; logo_url: string | null }>;
    bsn_confirmation_offset?: number;
    digid_sign_up_allowed: boolean;
    digid_mandatory: boolean;
    digid_api_url: string;
    communication_type: 'formal' | 'informal';
    settings: {
        title: string;
        description: string;
        description_alignment: 'left' | 'center' | 'right';
        description_html: string;
        overlay_enabled: boolean;
        overlay_type: string;
        overlay_opacity: number;
        banner_wide?: boolean;
        banner_color?: string;
        banner_background?: string;
        banner_background_mobile?: boolean;
        banner_collapse?: boolean;
        banner_position?: 'left' | 'center' | 'right';
        background_image?: string;
        banner_button?: boolean;
        banner_button_url?: string;
        banner_button_text?: string;
        banner_button_type?: 'color' | 'white';
        banner_button_target?: 'self' | '_blank';
    };
    fronts: {
        url_webshop: string;
        url_sponsor: string;
        url_provider: string;
        url_validator: string;
        url_app: string;
        url_sponsor_sign_up: string;
        url_provider_sign_up: string;
        url_validator_sign_up: string;
    };
    map?: {
        lon?: number;
        lat?: number;
    };
    banner?: Media;
    implementation?: {
        name?: string;
        root_product_category_id?: number;
        voucher_payout_informational_product_id?: number;
    };
    products_hard_limit?: number;
    products_soft_limit?: number;
    pages: {
        home: ImplementationPage;
        funds: ImplementationPage;
        privacy: ImplementationPage;
        products: ImplementationPage;
        provider: ImplementationPage;
        providers: ImplementationPage;
        explanation: ImplementationPage;
        block_home_products: ImplementationPage;
        block_home_product_categories: ImplementationPage;
        footer_app_info: ImplementationPage;
        footer_opening_times: ImplementationPage;
        terms_and_conditions: ImplementationPage;
        footer_contact_details: ImplementationPage;
    };
    has_productboard_integration: boolean;
    social_medias: Array<{
        type?: string;
        url?: string;
        title?: string;
    }>;
    pre_check_enabled: boolean;
    pre_check_banner_state: 'draft' | 'public';
    pre_check_banner_label?: string;
    pre_check_banner_title?: string;
    pre_check_banner_description?: string;
    pre_check_banner?: Media;
    pre_check_title?: string;
    pre_check_description?: string;
    show_home_map: boolean;
    show_home_products: boolean;
    show_providers_map: boolean;
    show_provider_map: boolean;
    show_office_map: boolean;
    webshop_wallet_mode?: WebshopWalletMode;
    webshop_reservation_mode?: WebshopWalletMode;
    pass_reservation_profile_mode?: 'prefill' | 'locked';
    webshop_fund_filter_in_wallet?: boolean;
    show_voucher_map: boolean;
    show_product_map: boolean;
    show_fund_image_list: boolean;
    show_fund_partners_page: boolean;
    page_title_suffix?: string;
    show_terms_checkbox?: boolean;
    show_privacy_checkbox?: boolean;
    languages: Array<Language>;
    products_default_sorting?: string;
    organization_id?: number;
};

export class ConfigService<T = AppConfigProp> {
    /**
     * @param apiRequest
     */
    public constructor(protected apiRequest: ApiRequestService<T> = new ApiRequestService<T>()) {}

    /**
     * Url prefix
     *
     * @param data
     */
    public prefix = '/platform';

    public get(type: string): Promise<ResponseSimple<T>> {
        return this.apiRequest.get(`${this.prefix}/config/${type}`);
    }
}

export function useConfigService(): ConfigService {
    return useState(new ConfigService())[0];
}
