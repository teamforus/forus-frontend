import React, { useEffect, useState } from 'react';
import useLatestRequest from '../../../../../dashboard/hooks/useLatestRequest';
import usePushDanger from '../../../../../dashboard/hooks/usePushDanger';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import useFilterNext from '../../../../../dashboard/modules/filter_next/useFilterNext';
import Paginator from '../../../../../dashboard/modules/paginator/components/Paginator';
import { PaginationData, ResponseError } from '../../../../../dashboard/props/ApiResponses';
import { VoucherPassReservation } from '../../../../props/models/VoucherPass';
import { useVoucherPassService } from '../../../../services/VoucherPassService';
import BlockLoader from '../../../elements/block-loader/BlockLoader';
import PaneGroupPanel from '../../../elements/block-panel-group/PaneGroupPanel';
import DetailListItemReservation from '../../../elements/detail-list/DetailListItemReservation';

export default function PassReservationsPanel({ passId }: { passId: number }) {
    const translate = useTranslate();
    const pushDanger = usePushDanger();
    const passService = useVoucherPassService();

    const [loading, setLoading] = useState(true);
    const [reservations, setReservations] = useState<PaginationData<VoucherPassReservation>>(null);
    const [filters, activeFilters, updateFilters] = useFilterNext({ page: 1, per_page: 15 });
    const runLatestRequest = useLatestRequest();

    useEffect(() => {
        runLatestRequest((config) => passService.listReservations(passId, activeFilters, config), {
            onStart: () => setLoading(true),
            onSuccess: (response) => setReservations(response.data),
            onError: (error: ResponseError) => {
                setReservations(null);
                pushDanger(translate('push.error'), error.data?.message);
            },
            onFinally: () => setLoading(false),
        });
    }, [activeFilters, passId, passService, pushDanger, runLatestRequest, translate]);

    return (
        <PaneGroupPanel title={translate('reservations.title')} icon="clipboard-text-outline">
            {loading && <BlockLoader />}

            {!loading && reservations && (
                <div className="block block-detail-list">
                    {reservations.meta.total === 0 ? (
                        translate('reservations.empty.title')
                    ) : (
                        <div className="detail-list-items">
                            {reservations.data.map((reservation) => (
                                <DetailListItemReservation key={reservation.id} reservation={reservation} />
                            ))}
                        </div>
                    )}

                    <div hidden={reservations.meta.last_page <= 1}>
                        <Paginator meta={reservations.meta} filters={filters} updateFilters={updateFilters} />
                    </div>
                </div>
            )}
        </PaneGroupPanel>
    );
}
