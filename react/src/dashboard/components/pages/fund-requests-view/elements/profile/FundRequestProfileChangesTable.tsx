import React from 'react';
import {
    FundRequestProfileCopyPreview as ProfileCopyPreview,
    HouseholdProfileRecord,
} from '../../../../../props/models/FundRequest';
import useTranslate from '../../../../../hooks/useTranslate';
import Label, { LabelType } from '../../../../elements/label/Label';
import TableEmptyValue from '../../../../elements/table-empty-value/TableEmptyValue';

export const actionLabels: Record<ProfileCopyPreview['records'][number]['action'], LabelType> = {
    add: 'success',
    update: 'primary',
    unchanged: 'default',
    not_copied: 'default',
};

export default function FundRequestProfileChangesTable({
    records,
}: {
    records: Array<ProfileCopyPreview['records'][number] | HouseholdProfileRecord>;
}) {
    const translate = useTranslate();

    return (
        <div className="approve-request-formula-body">
            <div className="table-wrapper table-wrapper-scroll">
                <table className="table">
                    <thead>
                        <tr>
                            <th title={translate('validation_request_details.profile_copy_preview.tooltips.field')}>
                                {translate('validation_request_details.profile_copy_preview.columns.field')}
                            </th>
                            <th title={translate('validation_request_details.profile_copy_preview.tooltips.current')}>
                                {translate('validation_request_details.profile_copy_preview.columns.current')}
                            </th>
                            <th title={translate('validation_request_details.profile_copy_preview.tooltips.value')}>
                                {translate('validation_request_details.profile_copy_preview.columns.value')}
                            </th>
                            <th title={translate('validation_request_details.profile_copy_preview.tooltips.action')}>
                                {translate('validation_request_details.profile_copy_preview.columns.action')}
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {records.map((record) => {
                            const action = record.action;
                            const actionLabel = translate(
                                `validation_request_details.profile_copy_preview.actions.${action}`,
                            );

                            return (
                                <tr key={record.record_type_key}>
                                    <td>{record.record_type_name}</td>
                                    <td>{record.current_value || <TableEmptyValue />}</td>
                                    <td>{record.application_value || <TableEmptyValue />}</td>
                                    <td>
                                        <Label type={action === 'clear' ? 'warning' : actionLabels[action]}>
                                            {actionLabel}
                                        </Label>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
