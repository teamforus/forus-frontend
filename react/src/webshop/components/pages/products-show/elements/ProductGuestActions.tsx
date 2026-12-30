import React, { Fragment } from 'react';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import useEnvData from '../../../../hooks/useEnvData';
import useStartFundRequest from '../../../elements/top-navbar/desktop/hooks/useStartFundRequest';

export default function ProductGuestActions({ onShowFunds }: { onShowFunds?: () => void }) {
    const envData = useEnvData();
    const translate = useTranslate();
    const startFundRequest = useStartFundRequest();

    return (
        <Fragment>
            <button
                type="button"
                className="button button-dark button-fill"
                data-dusk="productLogin"
                onClick={() => startFundRequest({ reset: 1 })}>
                {translate('product.labels.login_to_order')}
            </button>

            {onShowFunds && (
                <div className="product-overview-apply">
                    {translate(
                        `product.labels.${envData.client_key}.dont_have_voucher`,
                        {},
                        'product.labels.dont_have_voucher',
                    )}

                    <button
                        type="button"
                        className="product-overview-apply-link"
                        data-dusk="showApplicableFunds"
                        onClick={onShowFunds}>
                        {translate('product.labels.request_one_now')}
                        <em className="mdi mdi-chevron-right" aria-hidden="true" />
                    </button>
                </div>
            )}
        </Fragment>
    );
}
