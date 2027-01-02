import FundBase from '../../../dashboard/props/models/Fund';
import FundCriteriaStep from '../../../dashboard/props/models/FundCriteriaStep';
import FundCriteriaGroup from '../../../dashboard/props/models/FundCriteriaGroup';

export default interface Fund extends FundBase {
    received?: boolean;
    effective_reference_date: string;
    allow_fund_request_household_profiles?: boolean;
    household_unavailable?: boolean;
    external: boolean;
    allow_direct_requests?: boolean;
    has_pending_fund_requests: boolean;
    hide_meta?: boolean;
    taken_by_partner?: boolean;
    taken_by_partner_voucher?: boolean;
    taken_by_partner_pending_fund_request?: boolean;
    auto_validation?: boolean;
    bsn_confirmation_time?: number;
    criteria_steps?: Array<FundCriteriaStep>;
    criteria_groups?: Array<FundCriteriaGroup>;
    email_required?: boolean;
    contact_info_enabled?: boolean;
    contact_info_required?: boolean;
    contact_info_message_text?: string;
    contact_info_message_default?: string;
    criteria_label_requirement_show?: 'both' | 'required' | 'optional';
}
