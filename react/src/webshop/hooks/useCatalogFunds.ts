import { useContext, useEffect, useState } from 'react';
import useLatestRequestWithProgress from '../../dashboard/hooks/useLatestRequestWithProgress';
import { authContext } from '../contexts/AuthContext';
import Fund from '../props/models/Fund';
import { useFundService } from '../services/FundService';
import useAppConfigs from './useAppConfigs';

export default function useCatalogFunds() {
    const appConfigs = useAppConfigs();
    const { token } = useContext(authContext);

    const fundService = useFundService();
    const runLatestRequest = useLatestRequestWithProgress();

    const [result, setResult] = useState<{ token: string | null; funds: Fund[] | null }>(null);

    const walletOnly = appConfigs?.webshop_fund_filter_in_wallet;

    useEffect(() => {
        if (!appConfigs) {
            return;
        }

        runLatestRequest(
            (config) => {
                if (walletOnly && !token) {
                    return Promise.resolve([]);
                }

                return fundService
                    .list({ has_providers: 1, ...(walletOnly ? { in_wallet: 1 } : {}) }, config)
                    .then((res) => res.data.data);
            },
            {
                onSuccess: (funds) => setResult({ token, funds }),
                onError: () => setResult({ token, funds: null }),
            },
        );
    }, [appConfigs, fundService, runLatestRequest, token, walletOnly]);

    return result?.token === token ? result?.funds : null;
}
