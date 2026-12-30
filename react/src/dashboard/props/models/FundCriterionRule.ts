export default interface FundCriterionRule {
    record_type_key: string;
    compare_as_completed_years: boolean;
    operator: '<' | '<=' | '>' | '>=' | '!=' | '=';
    value: string;
}
