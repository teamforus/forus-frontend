import { isEqual } from 'lodash';
import { WebshopRoutes } from '../../../../modules/state_router/RouterBuilder';
import type ProductReservationOptions from '../../../../props/models/ProductReservationOptions';
import type { ProductReservationPassOption } from '../../../../props/models/ProductReservationOptions';
import type { ReservationDraft } from './reservationFields';

export type ReservationSelection = {
    route: WebshopRoutes;
    passId?: number;
    voucherId?: number;
    draft?: ReservationDraft;
};

export function availableReservationRoutes(routes: WebshopRoutes[], options: ProductReservationOptions) {
    return routes.filter((route) =>
        route === WebshopRoutes.VOUCHER_PASSES ? options.passes.length : options.direct_voucher_ids.length,
    );
}

export function resolveRefreshedSelection(
    selection: ReservationSelection,
    draft: ReservationDraft,
    pass: ProductReservationPassOption | null,
    updated: ProductReservationOptions,
    paths: WebshopRoutes[],
): ReservationSelection {
    const viaPass = selection.route === WebshopRoutes.VOUCHER_PASSES;
    const selectedPass = updated.passes.find((item) => item.id === draft.pass_id);
    const eligibleIds = viaPass ? selectedPass?.voucher_ids : updated.direct_voucher_ids;
    const route = paths.includes(selection.route) ? selection.route : paths[0];

    const addressChanged =
        draft.address_type &&
        !isEqual(
            pass?.addresses.find((address) => address.type === draft.address_type),
            selectedPass?.addresses.find((address) => address.type === draft.address_type),
        );

    const voucherStillEligible = eligibleIds?.includes(draft.voucher_id);
    const needsAddressReselection = addressChanged && !selectedPass?.profile_incomplete;
    const keepSelection = voucherStillEligible && !needsAddressReselection;

    return keepSelection ? { ...selection, draft } : { route, passId: selectedPass?.id };
}
