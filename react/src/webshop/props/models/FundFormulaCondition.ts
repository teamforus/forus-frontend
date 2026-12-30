export default interface FundFormulaCondition {
    record_type_key: string;
    record_type_name: string;
    operator: '=' | '<' | '<=' | '>' | '>=';
    value: string;
    compare_as_completed_years: boolean;
    value_locale: string;
}
