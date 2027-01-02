import React from 'react';
import useTranslate from '../../../../../../hooks/useTranslate';
import { HouseholdMember } from '../../../../../../props/models/FundRequest';
import Label from '../../../../../elements/label/Label';

export default function HouseholdPassesTable({ member }: { member: HouseholdMember }) {
    const translate = useTranslate();

    const printStatusCell = member.print_requested !== null && (
        <td className="text-right">
            <Label
                type={member.print_requested ? 'primary' : 'default'}
                dusk={member.print_requested ? 'householdPassPrintRequested' : 'householdPassPrintSkipped'}>
                {member.print_requested
                    ? translate('validation_request_details.household.print_requested')
                    : translate('validation_request_details.household.print_skipped')}
            </Label>
        </td>
    );

    return (
        <table className="table table-embed">
            <tbody>
                {member.passes.map((name, index) => (
                    <tr key={index}>
                        <td>{name}</td>
                        {printStatusCell}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
