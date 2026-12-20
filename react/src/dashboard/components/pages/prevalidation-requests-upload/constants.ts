import { ConfigurableTableColumn } from '../vouchers/hooks/useConfigurableTable';
import { LabelType } from '../../elements/label/Label';
import { PrevalidationRequestUploadOutcome } from './types';

export const resultLabelTypes: Record<PrevalidationRequestUploadOutcome['status'], LabelType> = {
    uploaded: 'success',
    failed: 'danger',
    unknown: 'warning',
    unsubmitted: 'default',
};

const rowColumn: ConfigurableTableColumn = {
    key: 'row',
    label: 'prevalidation_requests.upload.labels.row',
    tooltip: {
        key: 'row',
        title: 'prevalidation_requests.upload.labels.row',
        description: 'prevalidation_requests.upload.columns.row',
    },
};

export const errorColumns: ConfigurableTableColumn[] = [
    rowColumn,
    { key: 'column', label: 'prevalidation_requests.upload.labels.column' },
    { key: 'error', label: 'prevalidation_requests.upload.labels.error' },
];

export const previewColumns: ConfigurableTableColumn[] = [
    rowColumn,
    { key: 'bsn', label: 'prevalidation_requests.upload.labels.bsn' },
    { key: 'records', label: 'prevalidation_requests.upload.labels.records' },
];

export const recordColumns: ConfigurableTableColumn[] = [
    { key: 'field', label: 'prevalidation_requests.upload.labels.field' },
    { key: 'value', label: 'prevalidation_requests.upload.labels.value' },
];

export const resultColumns: ConfigurableTableColumn[] = [
    ...previewColumns.slice(0, 2),
    { key: 'errors', label: 'prevalidation_requests.upload.labels.errors' },
    { key: 'result', label: 'prevalidation_requests.upload.labels.result', headerClassName: 'text-right' },
];
