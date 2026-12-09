import Media from '../../../dashboard/props/models/Media';

export interface VoucherPassVoucher {
    id: number;
    number: string;
    type: 'regular' | 'product';
    fund: { name: string };
    product: { name: string } | null;
    last_active_day_locale: string | null;
    amount_locale: string | null;
}

export interface VoucherPassTransaction {
    id: number;
    target: 'provider' | 'iban' | 'top_up' | 'payout';
    direction: 'incoming' | 'outgoing';
    initiator: 'provider' | 'sponsor' | 'requester';
    is_reimbursement: boolean;
    reimbursement: null;
    fund: { allow_voucher_payout_note: string | null };
    target_locale: string;
    created_at_locale: string;
    amount_locale: string | null;
    organization: { name: string } | null;
}

export default interface VoucherPass {
    id: number;
    state: 'active' | 'deactivated';
    state_locale: string;
    label: string | null;
    how_it_works_html: string | null;
    style: {
        background_color: string;
        text_color: string;
        label_background_color: string;
        label_text_color: string;
    };
    code: string | null;
    access_type: 'owned' | 'shared';
    owner_name: string | null;
    owner_birth_date: string | null;
    owner_birth_date_locale: string | null;
    owner_municipality_code: string | null;
    organization: {
        id: number;
        name: string;
        email: string | null;
        phone: string | null;
        logo: Pick<Media, 'sizes'> | null;
    };
    created_at: string;
    created_at_locale: string;
}
