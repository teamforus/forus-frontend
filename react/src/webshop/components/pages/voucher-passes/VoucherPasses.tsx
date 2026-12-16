import React, { Fragment, useEffect, useState } from 'react';
import { createEnumParam, NumberParam } from 'use-query-params';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import usePushDanger from '../../../../dashboard/hooks/usePushDanger';
import useLatestRequestWithProgress from '../../../../dashboard/hooks/useLatestRequestWithProgress';
import useFilterNext from '../../../../dashboard/modules/filter_next/useFilterNext';
import Paginator from '../../../../dashboard/modules/paginator/components/Paginator';
import { PaginationData, ResponseError } from '../../../../dashboard/props/ApiResponses';
import VoucherPass from '../../../props/models/VoucherPass';
import { useVoucherPassService, VoucherPassFilters } from '../../../services/VoucherPassService';
import { WebshopRoutes } from '../../../modules/state_router/RouterBuilder';
import BlockShowcaseProfile from '../../elements/block-showcase/BlockShowcaseProfile';
import BlockLoader from '../../elements/block-loader/BlockLoader';
import EmptyBlock from '../../elements/empty-block/EmptyBlock';
import VoucherPassCard from './elements/VoucherPassCard';
import classNames from 'classnames';

export default function VoucherPasses() {
    const translate = useTranslate();
    const pushDanger = usePushDanger();

    const passService = useVoucherPassService();

    const [loading, setLoading] = useState(true);
    const [passes, setPasses] = useState<PaginationData<VoucherPass>>(null);

    const [filters, activeFilters, updateFilters] = useFilterNext<VoucherPassFilters>(
        { state: 'active', page: 1, per_page: 15 },
        {
            queryParams: {
                state: createEnumParam(['active', 'deactivated']),
                page: NumberParam,
                per_page: NumberParam,
            },
        },
    );

    const runLatestRequest = useLatestRequestWithProgress();

    useEffect(() => {
        runLatestRequest((config) => passService.list(activeFilters, config), {
            onStart: () => {
                setPasses(null);
                setLoading(true);
            },
            onSuccess: ({ data }) => setPasses(data),
            onError: (error: ResponseError) => {
                setPasses(null);
                pushDanger(translate('push.error'), error.data?.message);
            },
            onFinally: () => setLoading(false),
        });
    }, [activeFilters, passService, pushDanger, runLatestRequest, translate]);

    return (
        <BlockShowcaseProfile
            contentDusk="voucherPassesContent"
            breadcrumbItems={[
                { name: translate('vouchers.breadcrumbs.home'), state: WebshopRoutes.HOME },
                { name: translate('voucher_passes.title') },
            ]}
            profileHeader={
                <div className="profile-content-header clearfix">
                    <div className="profile-content-title">
                        <div className="pull-left">
                            {passes && <div className="profile-content-title-count">{passes.meta.total}</div>}
                            <h1 className="profile-content-header">{translate('voucher_passes.title')}</h1>
                        </div>
                    </div>

                    <div className="block block-label-tabs form pull-right">
                        <div className="label-tab-set">
                            {(['active', 'deactivated'] as const).map((state) => (
                                <button
                                    key={state}
                                    type="button"
                                    className={classNames(
                                        'label-tab label-tab-sm',
                                        filters.state === state && 'active',
                                    )}
                                    aria-pressed={filters.state === state}
                                    onClick={() => updateFilters({ state, page: 1 })}>
                                    {translate(`voucher_passes.${state}`)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            }>
            <Fragment>
                {loading && !passes && <BlockLoader />}

                {passes && (
                    <div className="block block-voucher-passes">
                        {passes.data.map((pass) => (
                            <VoucherPassCard key={pass.id} pass={pass} />
                        ))}

                        {passes.meta.total === 0 && (
                            <EmptyBlock
                                svgIcon="reimbursements"
                                title={translate(`voucher_passes.empty_${filters.state}`)}
                                hideLink={true}
                            />
                        )}

                        <div className="card" hidden={passes.meta.last_page <= 1}>
                            <div className="card-section">
                                <Paginator meta={passes.meta} filters={filters} updateFilters={updateFilters} />
                            </div>
                        </div>
                    </div>
                )}
            </Fragment>
        </BlockShowcaseProfile>
    );
}
