import type { WebshopWalletMode } from '../../dashboard/services/ConfigService';
import useAppConfigs from './useAppConfigs';
import { WebshopRoutes } from '../modules/state_router/RouterBuilder';

export default function useWalletRoutes() {
    return walletRoutesForMode(useAppConfigs()?.webshop_wallet_mode);
}

export function walletRoutesForMode(mode?: WebshopWalletMode) {
    switch (mode) {
        case 'passes_only':
            return [WebshopRoutes.VOUCHER_PASSES];
        case 'both_passes_primary':
            return [WebshopRoutes.VOUCHER_PASSES, WebshopRoutes.VOUCHERS];
        case 'both_vouchers_primary':
            return [WebshopRoutes.VOUCHERS, WebshopRoutes.VOUCHER_PASSES];
        default:
            return [WebshopRoutes.VOUCHERS];
    }
}
