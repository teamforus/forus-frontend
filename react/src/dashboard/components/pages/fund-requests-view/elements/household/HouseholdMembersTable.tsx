import React from 'react';
import useTranslate from '../../../../../hooks/useTranslate';
import { HouseholdMember } from '../../../../../props/models/FundRequest';
import HouseholdMembersTableRow from './HouseholdMembersTableRow';

export default function HouseholdMembersTable({
    members,
    preview = false,
}: {
    members: HouseholdMember[];
    preview?: boolean;
}) {
    const translate = useTranslate();

    return (
        <table className="table table-nowrap-headers">
            <thead>
                <tr>
                    <th>{translate('validation_request_details.household.role')}</th>
                    {preview && (
                        <>
                            <th>{translate('validation_request_details.household.name')}</th>
                            <th>{translate('validation_request_details.household.profile')}</th>
                        </>
                    )}
                    <th className="text-right">
                        {preview
                            ? translate('validation_request_details.household.eligible_funds')
                            : translate('validation_request_details.household.awarded_funds')}
                    </th>
                    <th className="text-right">{translate('validation_request_details.household.passes')}</th>
                </tr>
            </thead>

            <tbody>
                {members.map((member) => (
                    <HouseholdMembersTableRow
                        key={member.slot}
                        member={member}
                        preview={preview}
                        defaultExpanded={members.length === 1}
                    />
                ))}
            </tbody>
        </table>
    );
}
