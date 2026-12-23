import { useMemo } from 'react';
import Voucher from '../../../dashboard/props/models/Voucher';
import useFundMetaBuilder from './useFundMetaBuilder';
import Fund from '../../props/models/Fund';
import PayoutTransaction from '../../../dashboard/props/models/PayoutTransaction';

export default function useFundMeta(fund: Fund, payouts: Array<PayoutTransaction>, vouchers: Array<Voucher>) {
    const fundMetaBuilder = useFundMetaBuilder();

    return useMemo(() => {
        return fundMetaBuilder(fund, payouts, vouchers);
    }, [fundMetaBuilder, fund, vouchers, payouts]);
}
