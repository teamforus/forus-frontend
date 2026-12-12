import React, { ReactNode, useState } from 'react';
import useTranslate from '../../../../hooks/useTranslate';
import InfoBox from '../../../elements/info-box/InfoBox';
import Card from '../../../elements/card/Card';
import LoaderTableCard from '../../../elements/loader-table-card/LoaderTableCard';
import TableEmptyValue from '../../../elements/table-empty-value/TableEmptyValue';
import Paginator from '../../../../modules/paginator/components/Paginator';
import useRequesterImportPagination from '../../requester-imports/hooks/useRequesterImportPagination';
import { PrevalidationRequestCsvError } from '../types';
import { errorColumns } from '../constants';

export default function PrevalidationRequestErrorsCard({
    errors,
    footer,
}: {
    errors: PrevalidationRequestCsvError[];
    footer: ReactNode;
}) {
    const translate = useTranslate();

    const [paginatorKey] = useState('prevalidation_request_upload_errors');

    const { meta, filterValues, filterUpdate } = useRequesterImportPagination(errors.length, paginatorKey);

    return (
        <Card
            title={translate('prevalidation_requests.upload.validation_errors')}
            section={false}
            footerType="primary"
            dusk="prevalidationRequestUploadErrors"
            footer={footer}>
            <div className="card-section">
                <InfoBox type="danger" iconType="warning" iconColor="warning">
                    <p>{translate('prevalidation_requests.upload.correct_errors')}</p>
                </InfoBox>
            </div>

            <LoaderTableCard columns={errorColumns}>
                {errors.slice(meta.from - 1, meta.to).map((error, index) => (
                    <tr key={index} className="tr-narrow">
                        <td>{error.row || <TableEmptyValue />}</td>
                        <td>{error.column || <TableEmptyValue />}</td>
                        <td colSpan={2} className="text-white-space-normal">
                            {error.message}
                        </td>
                    </tr>
                ))}
            </LoaderTableCard>

            <div className="card-section">
                <Paginator meta={meta} filters={filterValues} updateFilters={filterUpdate} perPageKey={paginatorKey} />
            </div>
        </Card>
    );
}
