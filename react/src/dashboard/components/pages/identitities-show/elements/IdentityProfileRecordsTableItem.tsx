import React, { useState } from 'react';
import classNames from 'classnames';
import { ProfileRecord } from '../../../../props/models/Sponsor/SponsorIdentity';
import useTranslate from '../../../../hooks/useTranslate';
import TableEntityMain from '../../../elements/tables/elements/TableEntityMain';
import TableEmptyValue from '../../../elements/table-empty-value/TableEmptyValue';
import TableRowActions from '../../../elements/tables/TableRowActions';
import TableRowActionItem from '../../../elements/tables/TableRowActionItem';
import IdentityProfileRecordEmployee from './IdentityProfileRecordEmployee';
import IdentityProfileRecordsTableItemHistory from './IdentityProfileRecordsTableItemHistory';
import useProfileRecordSourceLabel from '../hooks/useProfileRecordSourceLabel';

export default function IdentityProfileRecordsTableItem({
    name,
    records,
    extra,
    onEdit,
}: {
    name: string;
    records?: Array<ProfileRecord>;
    extra?: string;
    onEdit?: () => void;
}) {
    const translate = useTranslate();
    const sourceLabel = useProfileRecordSourceLabel();

    const [showHistory, setShowHistory] = useState(false);

    const current = records?.[0];
    const hasHistory = records?.length > 0;

    return (
        <tbody>
            <tr
                className={classNames(hasHistory && 'tr-clickable')}
                onClick={hasHistory ? () => setShowHistory(!showHistory) : undefined}>
                <td>
                    <TableEntityMain
                        title={name}
                        titleLimit={64}
                        collapsed={hasHistory ? !showHistory : null}
                        collapsePlaceholder={!hasHistory}
                        collapsedClicked={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setShowHistory(!showHistory);
                        }}
                    />
                </td>
                <td>
                    {current?.value_locale ? (
                        <div className="text-strong">{current.value_locale}</div>
                    ) : (
                        <TableEmptyValue />
                    )}
                    {extra && <div className="text-muted-dark">{extra}</div>}
                </td>
                <td>{sourceLabel(current) || <TableEmptyValue />}</td>
                <td>
                    <IdentityProfileRecordEmployee record={current} />
                </td>
                <td className="table-td-actions text-right" onClick={(e) => e.stopPropagation()}>
                    {onEdit ? (
                        <TableRowActions
                            content={({ close }) => (
                                <div className="dropdown dropdown-actions">
                                    <TableRowActionItem
                                        type="button"
                                        onClick={() => {
                                            close();
                                            onEdit();
                                        }}>
                                        <em className="mdi mdi-pencil-outline icon-start" />
                                        {translate('identities.profile_records.edit')}
                                    </TableRowActionItem>
                                </div>
                            )}
                        />
                    ) : (
                        <TableEmptyValue />
                    )}
                </td>
            </tr>

            {showHistory && hasHistory && <IdentityProfileRecordsTableItemHistory records={records} colSpan={5} />}
        </tbody>
    );
}
