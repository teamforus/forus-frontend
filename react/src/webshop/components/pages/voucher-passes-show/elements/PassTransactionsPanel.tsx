import React, { useEffect, useState } from 'react';
import useLatestRequest from '../../../../../dashboard/hooks/useLatestRequest';
import usePushDanger from '../../../../../dashboard/hooks/usePushDanger';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import useFilterNext from '../../../../../dashboard/modules/filter_next/useFilterNext';
import Paginator from '../../../../../dashboard/modules/paginator/components/Paginator';
import { PaginationData, ResponseError } from '../../../../../dashboard/props/ApiResponses';
import { VoucherPassTransaction } from '../../../../props/models/VoucherPass';
import { useVoucherPassService } from '../../../../services/VoucherPassService';
import BlockLoader from '../../../elements/block-loader/BlockLoader';
import PaneGroupPanel from '../../../elements/block-panel-group/PaneGroupPanel';
import DetailListItemTransaction from '../../../elements/detail-list/DetailListItemTransaction';

export default function PassTransactionsPanel({ passId }: { passId: number }) {
    const translate = useTranslate();
    const pushDanger = usePushDanger();

    const passService = useVoucherPassService();

    const [loading, setLoading] = useState(true);
    const [transactions, setTransactions] = useState<PaginationData<VoucherPassTransaction>>(null);

    const [filters, activeFilters, updateFilters] = useFilterNext({ page: 1, per_page: 20 });
    const runLatestRequest = useLatestRequest();

    useEffect(() => {
        runLatestRequest((config) => passService.listTransactions(passId, activeFilters, config), {
            onStart: () => setLoading(true),
            onSuccess: (response) => setTransactions(response.data),
            onError: (error: ResponseError) => {
                setTransactions(null);
                pushDanger(translate('push.error'), error.data?.message);
            },
            onFinally: () => setLoading(false),
        });
    }, [activeFilters, passId, passService, pushDanger, runLatestRequest, translate]);

    return (
        <PaneGroupPanel title={translate('voucher.history.title')} icon="clipboard-text-outline">
            {loading && <BlockLoader />}

            {!loading && transactions && (
                <div className="block block-detail-list">
                    {transactions.meta.total === 0 ? (
                        translate('voucher.transactions.no_spending')
                    ) : (
                        <div className="detail-list-items">
                            {transactions.data.map((transaction) => (
                                <DetailListItemTransaction
                                    key={transaction.id}
                                    transaction={transaction}
                                    incoming={transaction.direction === 'incoming'}
                                    payoutNote={transaction.fund.allow_voucher_payout_note}
                                />
                            ))}
                        </div>
                    )}

                    <div hidden={transactions.meta.last_page <= 1}>
                        <Paginator meta={transactions.meta} filters={filters} updateFilters={updateFilters} />
                    </div>
                </div>
            )}
        </PaneGroupPanel>
    );
}
