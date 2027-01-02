import React from 'react';
import useTranslate from '../../../../../../hooks/useTranslate';
import { HouseholdVoucher } from '../../../../../../props/models/FundRequest';

export default function HouseholdVoucherBreakdownTable({ vouchers }: { vouchers: HouseholdVoucher[] }) {
    const translate = useTranslate();

    return (
        <table className="table table-embed">
            <thead>
                <tr>
                    <th>{translate('validation_request_details.household.voucher')}</th>
                    <th>{translate('validation_request_details.household.expiry')}</th>
                    <th className="text-right">{translate('validation_request_details.household.quantity')}</th>
                    <th className="text-right">{translate('validation_request_details.household.unit_amount')}</th>
                    <th className="text-right">{translate('validation_request_details.household.total')}</th>
                </tr>
            </thead>

            <tbody>
                {vouchers.map((voucher, index) => (
                    <tr className="tr-narrow" key={index} data-dusk={`householdVoucher_${voucher.type}`}>
                        <td>
                            {voucher.type === 'product'
                                ? voucher.product_name
                                : voucher.type === 'main'
                                  ? translate('validation_request_details.household.main')
                                  : translate('validation_request_details.household.separate')}
                        </td>
                        <td>{voucher.expire_at_locale}</td>
                        <td className="text-right">{voucher.quantity}</td>
                        <td className="text-right nowrap">{voucher.amount_locale}</td>
                        <td className="text-right text-semibold nowrap">{voucher.total_amount_locale}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
