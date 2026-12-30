import React from 'react';
import useTranslate from '../../../../../hooks/useTranslate';
import { HouseholdMember } from '../../../../../props/models/FundRequest';
import FundRequestProfileChangesTable from '../profile/FundRequestProfileChangesTable';
import HouseholdExpandableRow from './HouseholdExpandableRow';
import HouseholdFundOutcomesTable from './funds/HouseholdFundOutcomesTable';
import HouseholdPassesTable from './passes/HouseholdPassesTable';

export default function HouseholdMembersTableRow({
    member,
    preview,
    defaultExpanded,
}: {
    member: HouseholdMember;
    preview: boolean;
    defaultExpanded: boolean;
}) {
    const translate = useTranslate();

    const passCount = member.passes.length;
    const profile = preview ? member.profile : null;
    const recordCount = profile?.records.length;
    const awarded = member.outcomes.filter((outcome) => outcome.status !== 'skipped').length;
    const changed = profile?.records.filter((record) => record.action !== 'unchanged').length;
    const fundCounts = { awarded, total: member.outcomes.length };

    const role = member.slot.startsWith('child_')
        ? translate('validation_request_details.household.child', { number: member.slot.split('_')[1] })
        : member.slot === 'applicant'
          ? translate('validation_request_details.household.applicant')
          : translate('validation_request_details.household.partner');

    const details = (
        <table className="table table-embed">
            <tbody>
                {profile && (
                    <HouseholdExpandableRow
                        dusk="householdProfile"
                        title={translate('validation_request_details.household.profile')}
                        colSpan={2}
                        details={<FundRequestProfileChangesTable records={profile.records} />}>
                        <td className="text-right">
                            {recordCount === 1
                                ? translate('validation_request_details.household.one_record')
                                : translate('validation_request_details.household.records', { number: recordCount })}
                        </td>
                    </HouseholdExpandableRow>
                )}

                <HouseholdExpandableRow
                    dusk="householdFunds"
                    title={translate('validation_request_details.household.funds_title')}
                    colSpan={2}
                    details={<HouseholdFundOutcomesTable outcomes={member.outcomes} />}>
                    <td className="text-right">
                        {preview
                            ? translate('validation_request_details.household.eligible_count', fundCounts)
                            : translate('validation_request_details.household.awarded_count', fundCounts)}
                    </td>
                </HouseholdExpandableRow>

                <HouseholdExpandableRow
                    dusk="householdPasses"
                    title={translate('validation_request_details.household.passes_title')}
                    colSpan={2}
                    details={passCount > 0 && <HouseholdPassesTable member={member} />}>
                    <td className="text-right">
                        {passCount === 1
                            ? translate('validation_request_details.household.one_pass')
                            : translate('validation_request_details.household.pass_total', { number: passCount })}
                    </td>
                </HouseholdExpandableRow>
            </tbody>
        </table>
    );

    return (
        <HouseholdExpandableRow
            dusk={`householdMember${member.slot}`}
            title={role}
            collapseLabel={profile ? `${role} · ${profile.name}` : role}
            colSpan={preview ? 5 : 3}
            defaultExpanded={defaultExpanded}
            details={details}>
            {profile && (
                <>
                    <td className="text-semibold">{profile.name}</td>
                    <td data-dusk={profile.is_new ? 'householdProfileNew' : undefined}>
                        {profile.is_new
                            ? translate('validation_request_details.household.new_profile')
                            : changed
                              ? translate('validation_request_details.household.changes', { number: changed })
                              : translate('validation_request_details.household.unchanged')}
                    </td>
                </>
            )}

            <td className="text-right" data-dusk="householdFundCount">
                {translate('validation_request_details.household.funds', fundCounts)}
            </td>

            <td className="text-right" data-dusk="householdPassCount">
                <strong>{passCount}</strong>
            </td>
        </HouseholdExpandableRow>
    );
}
