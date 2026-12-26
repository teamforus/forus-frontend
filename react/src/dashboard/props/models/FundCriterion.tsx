import RecordType from './RecordType';
import FundCriterionRule from './FundCriterionRule';

export default interface FundCriterion {
    id?: number;
    record_type_key?: string;
    compare_as_completed_years?: boolean;
    operator: '<' | '<=' | '>' | '>=' | '!=' | '=' | '*';
    show_attachment: boolean;
    label?: string;
    order?: number;
    title?: string;
    description?: string;
    description_html?: string;
    extra_description?: string;
    extra_description_html?: string;
    record_type?: RecordType;
    min?: string;
    max?: string;
    optional: boolean;
    value?: string;
    has_record?: boolean;
    is_valid?: boolean;
    fund_criteria_step_id?: number;
    fund_criteria_group_id?: number;
    fill_type?: 'manual' | 'prefill';
    rules?: Array<FundCriterionRule>;
}
