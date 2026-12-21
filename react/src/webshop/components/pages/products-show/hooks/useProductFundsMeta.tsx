import { useEffect, useMemo, useState } from 'react';
import useLatestRequest from '../../../../../dashboard/hooks/useLatestRequest';
import useAppConfigs from '../../../../hooks/useAppConfigs';
import useFundMetaBuilder from '../../../../hooks/meta/useFundMetaBuilder';
import type Fund from '../../../../props/models/Fund';
import type { ProductFund } from '../../../../props/models/Product';
import { useFundService } from '../../../../services/FundService';

export default function useProductFundsMeta(offers: ProductFund[]) {
    const appConfigs = useAppConfigs();
    const fundMetaBuilder = useFundMetaBuilder();

    const fundService = useFundService();

    const [funds, setFunds] = useState<Fund[] | null>(null);

    const listFunds = useMemo(() => {
        const byId = new Map(funds?.map((fund) => [fund.id, fund]));

        return offers.map((offer) => ({
            ...fundMetaBuilder(byId.get(offer.id), [], [], appConfigs),
            ...offer,
        }));
    }, [appConfigs, fundMetaBuilder, funds, offers]);

    const runFundsRequest = useLatestRequest();

    useEffect(() => {
        const params = { check_criteria: 1, with_external: 1, fund_ids: offers.map((offer) => offer.id) };

        runFundsRequest((config) => fundService.list(params, config), {
            onStart: () => setFunds(null),
            onSuccess: (res) => setFunds(res.data.data),
            onError: () => setFunds([]),
        });
    }, [fundService, offers, runFundsRequest]);

    return { listFunds, loading: funds === null };
}
