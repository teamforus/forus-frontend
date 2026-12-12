import React, { Fragment, ReactNode, useState } from 'react';
import useTranslate from '../../../../hooks/useTranslate';
import InfoBox from '../../../elements/info-box/InfoBox';
import LoaderTableCard from '../../../elements/loader-table-card/LoaderTableCard';
import TableEntityMain from '../../../elements/tables/elements/TableEntityMain';
import TableEmptyValue from '../../../elements/table-empty-value/TableEmptyValue';
import Paginator from '../../../../modules/paginator/components/Paginator';
import useRequesterImportPagination from '../../requester-imports/hooks/useRequesterImportPagination';
import { PrevalidationRequestCsv } from '../types';
import { previewColumns, recordColumns } from '../constants';

export default function PrevalidationRequestPreviewCard({
    csv,
    fundName,
    fileName,
    footer,
}: {
    csv: PrevalidationRequestCsv;
    fundName: string;
    fileName: string;
    footer: ReactNode;
}) {
    const translate = useTranslate();

    const [paginatorKey] = useState('prevalidation_request_upload_preview');
    const [expandedRows, setExpandedRows] = useState<number[]>([]);

    const { meta, filterValues, filterUpdate } = useRequesterImportPagination(csv.rows.length, paginatorKey);

    const toggleRow = (index: number) => {
        setExpandedRows((rows) => (rows.includes(index) ? rows.filter((row) => row !== index) : [...rows, index]));
    };

    return (
        <div className="card" data-dusk="prevalidationRequestUploadPreview">
            <div className="card-header">
                <div className="card-title flex flex-grow">
                    {translate('prevalidation_requests.upload.preview.title')}
                </div>
            </div>

            <div className="card-section">
                <div className="flex flex-vertical flex-gap">
                    <div className="text-semibold">
                        {fundName} – {fileName}
                    </div>

                    <div className="card-text">
                        {translate('prevalidation_requests.upload.preview.description', { count: csv.rows.length })}
                    </div>

                    {csv.warnings.map((warning, index) => (
                        <InfoBox key={index} iconType="warning" iconColor="warning">
                            <p>{warning}</p>
                        </InfoBox>
                    ))}
                </div>
            </div>

            <LoaderTableCard columns={previewColumns}>
                {csv.rows.slice(meta.from - 1, meta.to).map((row, offset) => {
                    const index = meta.from - 1 + offset;
                    const records = Object.entries(row).filter(([key]) => key !== 'bsn');

                    return (
                        <Fragment key={index}>
                            <tr className="tr-clickable tr-narrow" onClick={() => toggleRow(index)}>
                                <td className="td-grow">
                                    <TableEntityMain
                                        title={translate('prevalidation_requests.upload.preview.row', {
                                            row: csv.rowNumbers[index],
                                        })}
                                        collapsed={!expandedRows.includes(index)}
                                        collapsedClicked={(event) => {
                                            event.stopPropagation();
                                            toggleRow(index);
                                        }}
                                    />
                                </td>
                                <td>{row.bsn || <TableEmptyValue />}</td>
                                <td colSpan={2}>
                                    {translate('prevalidation_requests.upload.preview.fields', {
                                        count: records.length,
                                    })}
                                </td>
                            </tr>

                            {expandedRows.includes(index) && (
                                <tr className="tr-narrow">
                                    <td colSpan={previewColumns.length + 1} className="td-paddless">
                                        {records.length > 0 ? (
                                            <LoaderTableCard
                                                columns={recordColumns}
                                                tableOptions={{ hasTooltips: false }}>
                                                {records.map(([key, value]) => (
                                                    <tr key={key} className="tr-gray tr-narrow">
                                                        <td>{key}</td>
                                                        <td className="text-white-space-normal">{value}</td>
                                                    </tr>
                                                ))}
                                            </LoaderTableCard>
                                        ) : (
                                            <div className="card-section">
                                                <div className="card-text">
                                                    {translate('prevalidation_requests.upload.preview.no_records')}
                                                </div>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            )}
                        </Fragment>
                    );
                })}
            </LoaderTableCard>

            <div className="card-section">
                <Paginator meta={meta} filters={filterValues} updateFilters={filterUpdate} perPageKey={paginatorKey} />
            </div>

            <div className="card-footer card-footer-primary">{footer}</div>
        </div>
    );
}
