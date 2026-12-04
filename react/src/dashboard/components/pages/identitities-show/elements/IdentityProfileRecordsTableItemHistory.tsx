import React from 'react';
import { ProfileRecord } from '../../../../props/models/Sponsor/SponsorIdentity';
import useConfigurableTable from '../../vouchers/hooks/useConfigurableTable';
import useSponsorIdentitiesService from '../../../../services/SponsorIdentitesService';
import TableEmptyValue from '../../../elements/table-empty-value/TableEmptyValue';
import TableDateTime from '../../../elements/tables/elements/TableDateTime';
import IdentityProfileRecordEmployee from './IdentityProfileRecordEmployee';
import useProfileRecordSourceLabel from '../hooks/useProfileRecordSourceLabel';

export default function IdentityProfileRecordsTableItemHistory({
    records,
    colSpan,
}: {
    records: Array<ProfileRecord>;
    colSpan: number;
}) {
    const sourceLabel = useProfileRecordSourceLabel();
    const sponsorIdentitiesService = useSponsorIdentitiesService();

    const { headElement, configsElement } = useConfigurableTable(
        sponsorIdentitiesService.getProfileRecordHistoryColumns(),
    );

    return (
        <tr>
            <td className="td-paddless relative" colSpan={colSpan}>
                {configsElement}

                <table className="table table-embed">
                    {headElement}

                    <tbody>
                        {records.map((record, index) => (
                            <tr key={record.id}>
                                <td>
                                    <div className="td-entity-main">
                                        <div className="td-entity-main-collapse">
                                            <em className="mdi"> </em>
                                        </div>
                                        <div className="td-entity-main-content">
                                            <TableDateTime value={record.created_at_locale} />
                                        </div>
                                    </div>
                                </td>
                                <td className="text-muted-dark">
                                    {records[index + 1]?.value_locale || <TableEmptyValue />}
                                </td>
                                <td className="text-strong">{record.value_locale || <TableEmptyValue />}</td>
                                <td>{sourceLabel(record) || <TableEmptyValue />}</td>
                                <td>
                                    <IdentityProfileRecordEmployee record={record} />
                                </td>
                                <td />
                            </tr>
                        ))}
                    </tbody>
                </table>
            </td>
        </tr>
    );
}
