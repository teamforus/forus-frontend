import { useCallback, useMemo } from 'react';
import { findLast, groupBy } from 'lodash';
import FundCriterionRule from '../../../../../dashboard/props/models/FundCriterionRule';
import { parseRecordDate } from '../../../../../dashboard/helpers/dates';
import { differenceInYears, isAfter, isBefore, isEqual } from 'date-fns';
import RecordType from '../../../../../dashboard/props/models/RecordType';
import { LocalCriterion } from '../FundRequest';
import isHouseholdCheckbox from '../helpers/isHouseholdCheckbox';

export default function useShouldRequestRecord(
    recordTypesByKey: { [key: string]: RecordType },
    criteria: LocalCriterion[],
    referenceDate: string,
    usesHouseholdProfiles: boolean,
) {
    const shouldRequestByRule = useCallback(
        (rule: FundCriterionRule, source?: LocalCriterion) => {
            const recordType = recordTypesByKey?.[rule?.record_type_key];
            const compareAsCompletedYears = rule.compare_as_completed_years;

            if (compareAsCompletedYears && (recordType?.type !== 'date' || !/^\d+$/.test(rule.value))) {
                return false;
            }

            if (!recordType) {
                return true;
            }

            let value = source?.input_value ?? '';

            if (source && String(value).trim() === '') {
                if (usesHouseholdProfiles && isHouseholdCheckbox(source)) {
                    value = 'Nee';
                } else if (usesHouseholdProfiles && source.record_type_key === 'household_children_count') {
                    value = '0';
                } else {
                    return false;
                }
            }

            if (['bool', 'iban', 'email', 'select', 'string'].includes(recordType.type)) {
                const validOption =
                    recordType.type == 'select' || recordType.type == 'bool'
                        ? recordType.options.map((item) => item.value.toString()).includes(value.toString())
                        : true;

                switch (rule.operator) {
                    case '=':
                        return value.toString() === rule.value.toString() && validOption;
                    case '!=':
                        return value.toString() != rule.value.toString() && validOption;
                    default:
                        return true;
                }
            }

            if (recordType.type == 'date' && !compareAsCompletedYears) {
                const dateValue = parseRecordDate(value);
                const dateRuleValue = parseRecordDate(rule.value);

                if (!dateValue || !dateRuleValue) {
                    return false;
                }

                switch (rule.operator) {
                    case '<':
                        return isBefore(dateValue, dateRuleValue);
                    case '<=':
                        return isBefore(dateValue, dateRuleValue) || isEqual(dateValue, dateRuleValue);
                    case '>':
                        return isBefore(dateRuleValue, dateValue);
                    case '>=':
                        return isBefore(dateRuleValue, dateValue) || isEqual(dateValue, dateRuleValue);
                    case '=':
                        return isEqual(dateValue, dateRuleValue);
                    case '!=':
                        return !isEqual(dateValue, dateRuleValue);
                    default:
                        return true;
                }
            }

            if (compareAsCompletedYears || recordType.type == 'number' || recordType.type == 'select_number') {
                let numberValue = Number(value);

                if (compareAsCompletedYears) {
                    const recordDate = parseRecordDate(value);
                    const asOf = parseRecordDate(referenceDate);

                    if (!recordDate || !asOf || isAfter(recordDate, asOf)) {
                        return false;
                    }

                    numberValue = differenceInYears(asOf, recordDate);
                }

                const numberRuleValue = Number(rule.value);

                const validOption =
                    recordType.type == 'select_number'
                        ? recordType.options.map((item) => Number(item.value)).includes(numberValue)
                        : true;

                switch (rule.operator) {
                    case '<':
                        return numberValue < numberRuleValue && validOption;
                    case '<=':
                        return numberValue <= numberRuleValue && validOption;
                    case '>':
                        return numberValue > numberRuleValue && validOption;
                    case '>=':
                        return numberValue >= numberRuleValue && validOption;
                    case '=':
                        return numberValue === numberRuleValue && validOption;
                    case '!=':
                        return numberValue != numberRuleValue && validOption;
                    default:
                        return true;
                }
            }
        },
        [recordTypesByKey, referenceDate, usesHouseholdProfiles],
    );

    return useMemo(() => {
        const byKey = groupBy(criteria, 'record_type_key');
        const requested = new Map<LocalCriterion, boolean>();

        function shouldRequestRecord(criterion: LocalCriterion): boolean {
            if (requested.has(criterion)) {
                return requested.get(criterion);
            }

            // Stop circular dependencies while checking the source questions.
            requested.set(criterion, false);

            const visible = criterion.rules.every((rule) => {
                const questions = byKey[rule.record_type_key];
                const source = findLast(questions, shouldRequestRecord);

                if (questions && !source) {
                    return false;
                }

                return shouldRequestByRule(rule, source);
            });

            requested.set(criterion, visible);

            return visible;
        }

        return shouldRequestRecord;
    }, [criteria, shouldRequestByRule]);
}
