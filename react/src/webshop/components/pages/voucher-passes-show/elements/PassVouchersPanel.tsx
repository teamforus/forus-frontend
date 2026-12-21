import React, { useEffect, useState } from 'react';
import useLatestRequest from '../../../../../dashboard/hooks/useLatestRequest';
import usePushDanger from '../../../../../dashboard/hooks/usePushDanger';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import useFilterNext from '../../../../../dashboard/modules/filter_next/useFilterNext';
import Paginator from '../../../../../dashboard/modules/paginator/components/Paginator';
import { PaginationData, ResponseError } from '../../../../../dashboard/props/ApiResponses';
import { VoucherPassVoucher } from '../../../../props/models/VoucherPass';
import { useVoucherPassService } from '../../../../services/VoucherPassService';
import DetailListItemVoucher from '../../../elements/detail-list/DetailListItemVoucher';
import BlockLoader from '../../../elements/block-loader/BlockLoader';
import PaneGroupPanel from '../../../elements/block-panel-group/PaneGroupPanel';

export default function PassVouchersPanel({ passId }: { passId: number }) {
    const translate = useTranslate();
    const pushDanger = usePushDanger();

    const passService = useVoucherPassService();

    const [loading, setLoading] = useState(true);
    const [vouchers, setVouchers] = useState<PaginationData<VoucherPassVoucher>>(null);

    const [filters, activeFilters, updateFilters] = useFilterNext({ page: 1, per_page: 20 });
    const runLatestRequest = useLatestRequest();

    useEffect(() => {
        runLatestRequest((config) => passService.listVouchers(passId, activeFilters, config), {
            onStart: () => setLoading(true),
            onSuccess: (response) => setVouchers(response.data),
            onError: (error: ResponseError) => {
                setVouchers(null);
                pushDanger(translate('push.error'), error.data?.message);
            },
            onFinally: () => setLoading(false),
        });
    }, [activeFilters, passId, passService, pushDanger, runLatestRequest, translate]);

    return (
        <PaneGroupPanel title={translate('profile_menu.buttons.vouchers')} icon="ticket-confirmation-outline">
            {loading && <BlockLoader />}

            {!loading && vouchers && (
                <div className="block block-detail-list">
                    {vouchers.meta.total === 0 ? (
                        translate('vouchers.empty.title')
                    ) : (
                        <div className="detail-list-items" hidden={!vouchers.data.length}>
                            {vouchers.data.map((voucher) => (
                                <DetailListItemVoucher key={voucher.id} voucher={voucher} />
                            ))}
                        </div>
                    )}

                    <div hidden={vouchers.meta.last_page <= 1}>
                        <Paginator meta={vouchers.meta} filters={filters} updateFilters={updateFilters} />
                    </div>
                </div>
            )}
        </PaneGroupPanel>
    );
}
