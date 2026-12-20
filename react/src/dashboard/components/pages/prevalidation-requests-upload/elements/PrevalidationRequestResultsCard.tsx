import React, { ReactNode, useMemo, useState } from 'react';
import useTranslate from '../../../../hooks/useTranslate';
import Label from '../../../elements/label/Label';
import InfoBox from '../../../elements/info-box/InfoBox';
import LoaderTableCard from '../../../elements/loader-table-card/LoaderTableCard';
import TableEmptyValue from '../../../elements/table-empty-value/TableEmptyValue';
import Paginator from '../../../../modules/paginator/components/Paginator';
import RequesterImportStatusFilter from '../../requester-imports/elements/RequesterImportStatusFilter';
import useRequesterImportPagination from '../../requester-imports/hooks/useRequesterImportPagination';
import { PrevalidationRequestCsv, PrevalidationRequestUploadOutcome } from '../types';
import { resultColumns, resultLabelTypes } from '../constants';

export default function PrevalidationRequestResultsCard({
    csv,
    results,
    footer,
}: {
    csv: PrevalidationRequestCsv;
    results: PrevalidationRequestUploadOutcome[];
    footer: ReactNode;
}) {
    const translate = useTranslate();

    const [status, setStatus] = useState('all');
    const [paginatorKey] = useState('prevalidation_request_upload_results');

    const filteredRows = useMemo(() => {
        return results.filter((row) => status === 'all' || row.status === status);
    }, [results, status]);

    const { meta, filterValues, filterUpdate } = useRequesterImportPagination(filteredRows.length, paginatorKey);

    return (
        <div className="card" data-dusk="prevalidationRequestUploadResults">
            <div className="card-header">
                <div className="card-title flex flex-grow">
                    {translate('prevalidation_requests.upload.results.title')}
                </div>

                <RequesterImportStatusFilter
                    value={status}
                    values={results.map((row) => row.status)}
                    labels={Object.fromEntries(
                        Object.keys(resultLabelTypes).map((key) => [
                            key,
                            translate(`prevalidation_requests.upload.results.statuses.${key}`),
                        ]),
                    )}
                    onChange={(value) => {
                        setStatus(value);
                        filterUpdate({ page: 1 });
                    }}
                />
            </div>

            <div className="card-section">
                <div className="flex flex-vertical flex-gap">
                    <div className="label-group">
                        {Object.entries(resultLabelTypes).map(([status, type]) => (
                            <Label key={status} type={type}>
                                {translate(`prevalidation_requests.upload.results.statuses.${status}`)}:{' '}
                                {results.filter((row) => row.status === status).length}
                            </Label>
                        ))}
                    </div>

                    {results.some(({ status }) => status === 'uploaded') && (
                        <div className="card-text">{translate('prevalidation_requests.upload.results.uploaded')}</div>
                    )}

                    {results.some(({ status }) => status === 'unknown') && (
                        <InfoBox iconType="warning" iconColor="warning">
                            <p>{translate('prevalidation_requests.upload.results.unknown')}</p>
                        </InfoBox>
                    )}

                    {results.some(({ status }) => status === 'unsubmitted') && (
                        <div className="card-text">
                            {translate('prevalidation_requests.upload.results.unsubmitted')}
                        </div>
                    )}
                </div>
            </div>

            <LoaderTableCard
                columns={resultColumns}
                empty={filteredRows.length === 0}
                emptyTitle={translate('requester_imports.status_filter.empty')}>
                {filteredRows.slice(meta.from - 1, meta.to).map((row) => (
                    <tr key={row.index} className="tr-narrow">
                        <td>
                            {translate('prevalidation_requests.upload.preview.row', {
                                row: csv.rowNumbers[row.index],
                            })}
                        </td>
                        <td>{csv.rows[row.index].bsn || <TableEmptyValue />}</td>
                        <td className="text-white-space-normal">
                            {row.errors?.length ? (
                                row.errors.map((error, index) => (
                                    <div key={index}>
                                        {error.column ? `${error.column}: ` : ''}
                                        {error.message}
                                    </div>
                                ))
                            ) : (
                                <TableEmptyValue />
                            )}
                        </td>
                        <td colSpan={2} className="text-right">
                            <Label type={resultLabelTypes[row.status]}>
                                {translate(`prevalidation_requests.upload.results.statuses.${row.status}`)}
                            </Label>
                        </td>
                    </tr>
                ))}
            </LoaderTableCard>

            {filteredRows.length > 0 && (
                <div className="card-section">
                    <Paginator
                        meta={meta}
                        filters={filterValues}
                        updateFilters={filterUpdate}
                        perPageKey={paginatorKey}
                    />
                </div>
            )}

            <div className="card-footer card-footer-primary">{footer}</div>
        </div>
    );
}
