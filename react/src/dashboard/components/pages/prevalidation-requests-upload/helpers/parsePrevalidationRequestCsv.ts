import Papa from 'papaparse';
import Fund from '../../../../props/models/Fund';
import { PrevalidationRequestCsv, PrevalidationRequestRow } from '../types';

export function getFundEligibilityRecord(fund: Fund): { key: string; value: string } | null {
    const key = fund.csv_required_keys_except_prefill.find((key) => key.endsWith('_eligible'));
    const value = fund.criteria?.find((criteria) => {
        return criteria.record_type_key == key && criteria.operator == '=';
    })?.value;

    return key && value ? { key, value } : null;
}

export function parsePrevalidationRequestCsv(
    text: string,
    fund: Fund,
    criteriaRecordTypeKeys: string[],
    translateEscaped: (key: string, options?: object) => string,
): PrevalidationRequestCsv {
    const translate = (key: string, options: object = {}) =>
        translateEscaped(key, { ...options, interpolation: { escapeValue: false } });

    const parsed = Papa.parse<string[]>(text, { dynamicTyping: false, skipEmptyLines: false });

    const result: PrevalidationRequestCsv = {
        headers: (parsed.data[0] || []).map((value) => value.trim()),
        rows: [],
        rowNumbers: [],
        errors: parsed.errors
            .filter((error) => error.code !== 'UndetectableDelimiter')
            .map((error) => ({ row: error.row !== undefined ? error.row + 1 : undefined, message: error.message })),
        warnings: [],
    };

    if (result.headers.filter((header) => header).length === 0) {
        result.errors.push({ message: translate('prevalidation_requests.upload.errors.empty_header') });
        return result;
    }

    const headers = new Set<string>();

    for (const header of result.headers) {
        if (headers.has(header)) {
            result.errors.push({
                column: header,
                message: translate('prevalidation_requests.upload.errors.duplicate_header'),
            });
        }

        headers.add(header);
    }

    if (!headers.has('bsn')) {
        result.errors.push({ message: translate('prevalidation_requests.upload.errors.missing_bsn') });
    }

    const eligibility = getFundEligibilityRecord(fund);
    const appendEligibility = eligibility && !headers.has(eligibility.key);
    const keys = appendEligibility ? [eligibility.key, ...result.headers] : result.headers;

    const invalidKeys = keys.filter((key) => key !== 'bsn' && !criteriaRecordTypeKeys.includes(key));
    const missingKeys = fund.csv_required_keys_except_prefill.filter((key) => !keys.includes(key));

    const optionalKeys = keys.filter((key) => {
        return (
            key !== 'bsn' &&
            !fund.csv_required_keys_except_prefill.includes(key) &&
            !fund.csv_required_keys_by_groups.includes(key)
        );
    });

    if (invalidKeys.length > 0) {
        result.errors.push({
            message: translate('prevalidation_requests.upload.errors.invalid_record_types', {
                keys: invalidKeys.join("', '"),
            }),
        });
    }

    if (missingKeys.length > 0) {
        result.errors.push({
            message: translate('prevalidation_requests.upload.errors.missing_record_types', {
                fund: fund.name,
                keys: missingKeys.join("', '"),
            }),
        });
    }

    if (optionalKeys.length > 0) {
        result.warnings.push(
            translate('prevalidation_requests.upload.warnings.optional_record_types', {
                fund: fund.name,
                keys: optionalKeys.join("', '"),
            }),
        );
    }

    const bsns = new Map<string, number>();

    parsed.data.slice(1).forEach((cells, index) => {
        const rowNumber = index + 2;

        if (cells.every((cell) => !cell?.trim())) {
            return;
        }

        const row: PrevalidationRequestRow = appendEligibility ? { [eligibility.key]: eligibility.value } : {};

        result.headers.forEach((header, headerIndex) => {
            const value = cells[headerIndex]?.trim();

            if (header && value) {
                row[header] = value;
            }
        });

        if (row.bsn) {
            if (bsns.has(row.bsn)) {
                result.errors.push({
                    row: rowNumber,
                    column: 'bsn',
                    message: translate('prevalidation_requests.upload.errors.duplicate_bsn', {
                        row: bsns.get(row.bsn),
                    }),
                });
            } else {
                bsns.set(row.bsn, rowNumber);
            }
        }

        result.rows.push(row);
        result.rowNumbers.push(rowNumber);
    });

    if (!result.rows.length) {
        result.errors.push({ message: translate('prevalidation_requests.upload.errors.empty_body') });
    }

    return result;
}
