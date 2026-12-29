import { differenceInCalendarDays } from 'date-fns';
import { dateParse } from '../../../../../dashboard/helpers/dates';
import type Product from '../../../../props/models/Product';
import type { ProductReservationVoucherOption } from '../../../../props/models/ProductReservationOptions';

export enum Step {
    Email,
    Pass,
    Voucher,
    Selection,
    Details,
    Address,
    Notes,
    Confirm,
    Finished,
}

export function reservationSteps(reservation: Product['reservation'], viaPass: boolean) {
    return [
        Step.Email,
        ...(viaPass ? [Step.Pass] : []),
        Step.Voucher,
        Step.Selection,
        Step.Details,
        ...(reservation.address !== 'no' ? [Step.Address] : []),
        ...(reservation.note !== 'no' ? [Step.Notes] : []),
        Step.Confirm,
    ];
}

export function cancellationDays(product: Product, vouchers: ProductReservationVoucherOption[]) {
    const today = new Date();

    const periods = vouchers.map((voucher) => {
        const fund = product.funds.find((item) => item.id === voucher.fund_id);

        const dates = [voucher.reservable_expire_at, product.expire_at, fund?.end_at]
            .map((date) => dateParse(date))
            .filter(Boolean);

        return Math.min(14, ...dates.map((date) => differenceInCalendarDays(date, today)));
    });

    return periods.every((days) => days === periods[0]) ? periods[0] : null;
}
