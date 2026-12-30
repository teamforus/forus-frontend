import type { LocalCriterion } from '../FundRequest';

export default function isHouseholdCheckbox(criterion: LocalCriterion): boolean {
    const key = criterion.record_type_key;

    return (
        criterion.record_type?.type === 'bool' &&
        (key?.startsWith('household_') || key === 'has_different_mailing_address')
    );
}
