import React from 'react';
import useTranslate from '../../../../../../dashboard/hooks/useTranslate';
import useAssetUrl from '../../../../../hooks/useAssetUrl';
import type Product from '../../../../../props/models/Product';
import type { ProductFund } from '../../../../../props/models/Product';
import type {
    ProductReservationPassOption,
    ProductReservationVoucherOption,
} from '../../../../../props/models/ProductReservationOptions';
import { useProductService } from '../../../../../services/ProductService';
import ReservationVoucherPricing from '../ReservationVoucherPricing';

export default function ReservationSelectionSummary({
    product,
    pass,
    voucher,
    fund,
}: {
    product: Product;
    pass: ProductReservationPassOption | null;
    voucher: ProductReservationVoucherOption;
    fund?: ProductFund;
}) {
    const assetUrl = useAssetUrl();
    const translate = useTranslate();
    const productService = useProductService();

    const holder = [pass?.first_name, pass?.last_name].filter(Boolean).join(' ');

    return (
        <div className="reservation-overview" data-dusk="reservationSelection">
            <dl className="overview-list reservation-summary">
                <div className="overview-item overview-item-full reservation-summary-with-image">
                    <dt className="overview-item-label">
                        <img
                            className="reservation-summary-image"
                            src={
                                product.photos[0]?.sizes.thumbnail ||
                                assetUrl('/assets/img/placeholders/product-thumbnail.png')
                            }
                            alt={productService.transformProductAlternativeText(product)}
                        />
                        {translate('modal_reserve_product.summary.offer')}
                    </dt>
                    <dd className="overview-item-value">
                        <strong className="reservation-summary-name">{product.name}</strong>
                        {translate('modal_reserve_product.summary.provider', { provider: product.organization.name })}
                    </dd>
                </div>

                <div className="overview-item overview-item-full reservation-summary-with-image">
                    <dt className="overview-item-label">
                        <img
                            className="reservation-summary-image reservation-summary-logo"
                            src={fund?.logo?.sizes.thumbnail || assetUrl('/assets/img/placeholders/fund-thumbnail.png')}
                            alt=""
                        />
                        {translate('product_payment.voucher')}
                    </dt>
                    <dd className="overview-item-value">
                        <strong className="reservation-summary-name">
                            {fund?.name} #{voucher.number}
                        </strong>

                        {pass &&
                            translate('modal_reserve_product.summary.via', {
                                pass: [holder, pass.label, pass.code].filter(Boolean).join(' · '),
                            })}
                    </dd>
                </div>

                <div className="overview-item overview-item-full reservation-summary-payment">
                    <dt className="overview-item-label">{translate('modal_reserve_product.summary.payment')}</dt>
                    <dd className="overview-item-value">
                        <ReservationVoucherPricing voucher={voucher} summary />
                    </dd>
                </div>
            </dl>
        </div>
    );
}
