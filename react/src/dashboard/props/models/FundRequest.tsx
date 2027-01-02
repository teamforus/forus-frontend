import Fund from './Fund';
import FundRequestRecord from './FundRequestRecord';
import Employee from './Employee';
import FundCriterion from './FundCriterion';
import Voucher from './Voucher';
import PayoutTransaction from './PayoutTransaction';

export interface FundRequestFormula {
    total_amount: string;
    total_products: string;
    items: Array<{
        record: string;
        type: string;
        value: string;
        count: string;
        total: string;
    }>;
    products: Array<{
        record: string;
        type: string;
        value: string;
        count: string;
        total: string;
    }>;
}

export interface FundRequestProfileCopyPreview {
    profile_id: number | null;
    records: Array<{
        record_type_key: string;
        record_type_name: string;
        current_value: string | null;
        application_value: string | null;
        action: 'add' | 'update' | 'unchanged' | 'not_copied';
    }>;
}

export interface FundRequestRecordGroup {
    id: number;
    title: string;
    organization_id?: number;
    fund_id?: number;
    order: number;
    record_ids: Array<number>;
}

export type HouseholdVoucher = {
    type: 'main' | 'separate' | 'product';
    product_name?: string;
    quantity: number;
    amount: number;
    amount_locale: string;
    total_amount: number;
    total_amount_locale: string;
    expire_at: string;
    expire_at_locale: string;
};

export type HouseholdOutcome = {
    fund_id: number;
    fund_name: string;
    reference_date: string;
    reference_date_locale: string;
} & (
    | {
          status: 'eligible' | 'created';
          reason: null;
          vouchers: HouseholdVoucher[];
          voucher_count: number;
          total_amount: number;
          total_amount_locale: string;
      }
    | {
          status: 'skipped';
          reason: 'existing_voucher' | 'cannot_receive' | 'unmet_criteria' | 'no_matching_formula' | 'no_units';
      }
);

export type HouseholdProfileRecord = Omit<FundRequestProfileCopyPreview['records'][number], 'action'> & {
    action: 'add' | 'update' | 'clear' | 'unchanged';
};

export type HouseholdMember = {
    slot: 'applicant' | 'partner' | `child_${number}`;
    profile: {
        name: string;
        is_new: boolean;
        records: HouseholdProfileRecord[];
    } | null;
    outcomes: HouseholdOutcome[];
    passes: string[];
    print_requested: boolean | null;
};

export type HouseholdPreview = {
    preview_version: string;
    members: HouseholdMember[];
    pass_count: number;
    delivery: {
        recipient: string;
        address: string;
        postal_code: string;
        city: string;
    } | null;
};

export interface FundRequestMissedRecord {
    id: number;
    group: string;
    type: string;
    field: string;
}

export default interface FundRequest {
    id: number;
    bsn?: string | null;
    email?: string | null;
    fund: Fund & {
        criteria: Array<FundCriterion>;
        organization_id?: string;
        organization_name?: string;
    };
    fund_id: number;
    lead_time_days: number;
    lead_time_locale: string;
    allowed_employees: Array<Employee>;
    contact_information: string | null;
    note: string;
    records: Array<FundRequestRecord>;
    record_groups?: Array<FundRequestRecordGroup>;
    replaced: boolean;
    state: 'pending' | 'approved' | 'declined' | 'disregarded';
    employee: Employee;
    employee_id: number;
    state_locale: string;
    updated_at?: string | null;
    updated_at_locale?: string | null;
    created_at?: string | null;
    created_at_locale?: string | null;
    resolved_at?: string | null;
    resolved_at_locale?: string | null;
    expire_at?: string | null;
    expire_at_locale?: string | null;
    payouts?: Array<PayoutTransaction>;
    vouchers?: Array<Voucher>;
    current_period?: boolean;
    active_vouchers?: Array<Voucher>;
    identity_id?: number;
    missed_records?: Array<FundRequestMissedRecord>;
    missing_records_approved?: boolean;
    expired?: boolean;
    is_household?: boolean;
    household_outcomes?: HouseholdMember[];
}
