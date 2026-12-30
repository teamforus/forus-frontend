import FundCriterion from '../props/models/FundCriterion';
import { dateFormat, parseRecordDate } from './dates';

function getCompletedYearsRange({ operator, value, min, max }: FundCriterion) {
    let lower = min == null || min === '' ? null : Number(min);
    let upper = max == null || max === '' ? null : Number(max);
    const years = Number(value);

    if (operator === '=') {
        return { min: years, max: years };
    }

    if (operator === '>' || operator === '>=') {
        lower = Math.max(lower ?? years, operator === '>' ? years + 1 : years);
    }

    if (operator === '<' || operator === '<=') {
        upper = Math.min(upper ?? years, operator === '<' ? years - 1 : years);
    }

    return { min: lower, max: upper };
}

export function getDateCriterionRange(criterion: FundCriterion) {
    if (criterion.record_type.type !== 'date') {
        return null;
    }

    const { operator, value, compare_as_completed_years: years } = criterion;
    const format = (date: string) => dateFormat(parseRecordDate(date), 'dd-MM-yyyy');
    const { min, max } = years
        ? getCompletedYearsRange(criterion)
        : {
              min: format(['>', '>=', '='].includes(operator) ? value : criterion.min),
              max: format(['<', '<=', '='].includes(operator) ? value : criterion.max),
          };

    if (min === null && max === null) {
        return { key: 'any' };
    }

    if (min === max) {
        return { key: 'same', value: min };
    }

    if (!years && operator === '>') {
        return max === null ? { key: 'more', value: min } : { key: 'above_to_max', min, max };
    }

    if (!years && operator === '<') {
        return min === null ? { key: 'less', value: max } : { key: 'min_to_below', min, max };
    }

    if (min !== null && max !== null) {
        return { key: 'range', min, max };
    }

    return min !== null ? { key: 'more_or_equal', value: min } : { key: 'less_or_equal', value: max };
}

export function getDateCriterionHint(criterion: FundCriterion, translate: (key: string, params?: object) => string) {
    const range = getDateCriterionRange(criterion);

    if (!range) {
        return null;
    }

    if (!criterion.compare_as_completed_years) {
        return translate(`components.criterion_date.${range.key}`, range);
    }

    if (range.value == null) {
        return translate(`components.completed_years.${range.key}`, range);
    }

    const years =
        range.value === 1
            ? translate('components.completed_years.one')
            : translate('components.completed_years.multiple', range);

    return translate(`components.completed_years.${range.key}`, { years });
}
