import { parse, format, isValid } from 'date-fns';

// safe date
export function dateParse(value?: string, dateFormat = 'yyyy-MM-dd') {
    if (!value) {
        return null;
    }

    const parsedDate = parse(value, dateFormat, new Date());
    return isValid(parsedDate) ? parsedDate : null;
}

export function parseRecordDate(value?: string) {
    if (!value || !/^(\d{2}-\d{2}-\d{4}|\d{4}-\d{2}-\d{2})$/.test(value)) {
        return null;
    }

    return dateParse(value, value[4] === '-' ? 'yyyy-MM-dd' : 'dd-MM-yyyy');
}

// safe date
export function dateFormat(value?: Date, dateFormat = 'yyyy-MM-dd') {
    return value ? format(value, dateFormat) : null;
}
