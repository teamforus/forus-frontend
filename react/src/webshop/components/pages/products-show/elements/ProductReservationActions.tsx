import React, { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import useLatestRequestWithProgress from '../../../../../dashboard/hooks/useLatestRequestWithProgress';
import useOpenModal from '../../../../../dashboard/hooks/useOpenModal';
import usePushDanger from '../../../../../dashboard/hooks/usePushDanger';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import useAuthIdentity from '../../../../hooks/useAuthIdentity';
import type Product from '../../../../props/models/Product';
import type ProductReservationOptions from '../../../../props/models/ProductReservationOptions';
import { useProductService } from '../../../../services/ProductService';
import ModalProductReserve from '../../../modals/modal-product-reserve/ModalProductReserve';

export default function ProductReservationActions({
    product,
    onShowFunds,
    onProductChanged,
}: {
    product: Product;
    onShowFunds: () => void;
    onProductChanged: () => void;
}) {
    const openModal = useOpenModal();
    const pushDanger = usePushDanger();
    const translate = useTranslate();
    const authIdentity = useAuthIdentity();

    const productService = useProductService();

    const [loading, setLoading] = useState(true);
    const [options, setOptions] = useState<ProductReservationOptions>(null);

    const actionRef = useRef<HTMLButtonElement>(null);

    const runOptionsRequest = useLatestRequestWithProgress();

    const loadOptions = useCallback(
        (onLoaded?: (options: ProductReservationOptions) => void, onError?: () => void) => {
            runOptionsRequest((config) => productService.reservationOptions(product.id, config), {
                onStart: () => {
                    setLoading(true);
                    setOptions(null);
                },
                onSuccess: ({ data }) => {
                    setOptions(data.data);
                    onLoaded?.(data.data);
                },
                onError,
                onFinally: () => setLoading(false),
            });
        },
        [product.id, productService, runOptionsRequest],
    );

    useEffect(() => {
        if (!authIdentity) {
            return;
        }

        loadOptions(undefined, () => {
            pushDanger(translate('push.error'), translate('product.reservation_options_unavailable'));
        });
    }, [authIdentity, loadOptions, pushDanger, translate]);

    if (authIdentity && loading) {
        return (
            <button
                type="button"
                className="button button-primary button-fill"
                data-dusk="reservationOptionsLoading"
                disabled>
                <em className="mdi mdi-loading mdi-spin icon-start" aria-hidden="true" />
                {translate('reservation.details.loading')}
            </button>
        );
    }

    if (!authIdentity || !options?.vouchers.length) {
        return (
            <button
                ref={actionRef}
                type="button"
                className="button button-primary button-fill"
                data-dusk="showApplicableFunds"
                onClick={onShowFunds}>
                {translate('product.buttons.show_applicable_funds')}
            </button>
        );
    }

    const openReservation = () => {
        openModal(
            (modal) => (
                <ModalProductReserve
                    modal={modal}
                    product={product}
                    options={options}
                    loadOptions={loadOptions}
                    onProductChanged={onProductChanged}
                />
            ),
            {
                onClosed: () => actionRef.current?.focus(),
            },
        );
    };

    return (
        <Fragment>
            <button
                ref={actionRef}
                type="button"
                className="button button-primary button-fill"
                aria-haspopup="dialog"
                data-dusk="reserveProduct"
                onClick={openReservation}>
                {translate('product.buttons.buy')}
            </button>

            <div className="product-overview-apply">
                <button
                    type="button"
                    className="product-overview-apply-link"
                    data-dusk="seeAllFundOptions"
                    onClick={onShowFunds}>
                    {translate('product.buttons.see_all_fund_options')}
                    <em className="mdi mdi-chevron-down" aria-hidden="true" />
                </button>
            </div>
        </Fragment>
    );
}
