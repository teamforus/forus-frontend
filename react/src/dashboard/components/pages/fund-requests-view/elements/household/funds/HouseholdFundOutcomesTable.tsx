import React from 'react';
import useTranslate from '../../../../../../hooks/useTranslate';
import { HouseholdOutcome } from '../../../../../../props/models/FundRequest';
import HouseholdFundOutcomeRow from './HouseholdFundOutcomeRow';

export default function HouseholdFundOutcomesTable({ outcomes }: { outcomes: HouseholdOutcome[] }) {
    const translate = useTranslate();

    return (
        <table className="table table-embed">
            <thead>
                <tr>
                    <th>{translate('validation_request_details.household.fund')}</th>
                    <th>{translate('validation_request_details.household.reference')}</th>
                    <th>{translate('validation_request_details.household.fund_status')}</th>
                    <th>{translate('validation_request_details.household.details')}</th>
                    <th className="text-right">{translate('validation_request_details.household.total_value')}</th>
                </tr>
            </thead>

            <tbody>
                {outcomes.map((outcome) => (
                    <HouseholdFundOutcomeRow key={outcome.fund_id} outcome={outcome} />
                ))}
            </tbody>
        </table>
    );
}
