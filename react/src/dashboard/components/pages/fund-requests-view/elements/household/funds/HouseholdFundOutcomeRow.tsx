import React from 'react';
import useTranslate from '../../../../../../hooks/useTranslate';
import { HouseholdOutcome } from '../../../../../../props/models/FundRequest';
import Label from '../../../../../elements/label/Label';
import TableEmptyValue from '../../../../../elements/table-empty-value/TableEmptyValue';
import HouseholdExpandableRow from '../HouseholdExpandableRow';
import HouseholdVoucherBreakdownTable from './HouseholdVoucherBreakdownTable';

const statusKeys: Record<HouseholdOutcome['status'], string> = {
    eligible: 'validation_request_details.household.status.eligible',
    created: 'validation_request_details.household.status.created',
    skipped: 'validation_request_details.household.status.skipped',
};

const reasonKeys: Record<NonNullable<HouseholdOutcome['reason']>, string> = {
    existing_voucher: 'validation_request_details.household.reasons.existing_voucher',
    cannot_receive: 'validation_request_details.household.reasons.cannot_receive',
    unmet_criteria: 'validation_request_details.household.reasons.unmet_criteria',
    no_matching_formula: 'validation_request_details.household.reasons.no_matching_formula',
    no_units: 'validation_request_details.household.reasons.no_units',
};

export default function HouseholdFundOutcomeRow({ outcome }: { outcome: HouseholdOutcome }) {
    const translate = useTranslate();

    const skipped = outcome.status === 'skipped';

    return (
        <HouseholdExpandableRow
            dusk={`householdFund${outcome.fund_id}`}
            title={outcome.fund_name}
            colSpan={5}
            details={!skipped && <HouseholdVoucherBreakdownTable vouchers={outcome.vouchers} />}>
            <td>{outcome.reference_date_locale}</td>
            <td>
                <Label type={skipped ? 'default' : 'success'} dusk={`householdFundStatus_${outcome.status}`}>
                    {translate(statusKeys[outcome.status])}
                </Label>
            </td>
            <td data-dusk={skipped ? `householdFundReason_${outcome.reason}` : 'householdVoucherCount'}>
                {skipped
                    ? translate(reasonKeys[outcome.reason])
                    : outcome.voucher_count === 1
                      ? translate('validation_request_details.household.one_voucher')
                      : translate('validation_request_details.household.vouchers', { quantity: outcome.voucher_count })}
            </td>
            <td className="text-right text-semibold nowrap">
                {skipped ? <TableEmptyValue /> : outcome.total_amount_locale}
            </td>
        </HouseholdExpandableRow>
    );
}
