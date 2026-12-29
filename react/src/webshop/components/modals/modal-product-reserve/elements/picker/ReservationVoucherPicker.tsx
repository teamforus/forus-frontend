import React from 'react';
import useTranslate from '../../../../../../dashboard/hooks/useTranslate';
import useAssetUrl from '../../../../../hooks/useAssetUrl';
import type { ProductFund } from '../../../../../props/models/Product';
import type { ProductReservationVoucherOption } from '../../../../../props/models/ProductReservationOptions';
import ReservationVoucherPricing from '../ReservationVoucherPricing';

export default function ReservationVoucherPicker({
    viaPass,
    vouchers,
    funds,
    onSelect,
}: {
    viaPass: boolean;
    vouchers: ProductReservationVoucherOption[];
    funds: Map<number, ProductFund>;
    onSelect: (id: number) => void;
}) {
    const assetUrl = useAssetUrl();
    const translate = useTranslate();

    return (
        <section className="block block-reservation-vouchers">
            <h4 className="reservation-voucher-heading">
                {viaPass ? translate('modal_reserve_product.choose_linked_voucher') : translate('vouchers.title')}
            </h4>

            {vouchers.map((voucher) => {
                const fund = funds.get(voucher.fund_id);

                return (
                    <button
                        key={voucher.id}
                        data-dusk={`reservationVoucher${voucher.id}`}
                        type="button"
                        className="reservation-voucher-item text-left"
                        onClick={() => onSelect(voucher.id)}>
                        <span className="reservation-voucher-image">
                            <img
                                src={
                                    fund?.logo?.sizes?.thumbnail ||
                                    assetUrl('/assets/img/placeholders/fund-thumbnail.png')
                                }
                                alt=""
                            />
                        </span>

                        <span className="reservation-voucher-details">
                            <span className="reservation-voucher-info">
                                <strong className="reservation-voucher-name">
                                    {fund?.name} #{voucher.number}
                                </strong>

                                <span className="reservation-voucher-meta reservation-voucher-validity">
                                    <span className="reservation-voucher-issuer" title={voucher.issuer_name}>
                                        {voucher.issuer_name}
                                    </span>

                                    {voucher.reservable_expire_at_locale && (
                                        <span className="reservation-voucher-expiry">
                                            {translate('product.labels.expire_by_date', {
                                                date: voucher.reservable_expire_at_locale,
                                            })}
                                        </span>
                                    )}
                                </span>

                                {voucher.remaining_uses !== null && (
                                    <span className="reservation-voucher-meta">
                                        {translate('modal_reserve_product.remaining_uses', {
                                            count: voucher.remaining_uses,
                                        })}
                                    </span>
                                )}

                                {voucher.amount_locale !== null && (
                                    <strong className="reservation-voucher-balance" data-dusk="voucherAmount">
                                        {voucher.amount_locale}
                                    </strong>
                                )}
                            </span>

                            <ReservationVoucherPricing voucher={voucher} />
                        </span>
                    </button>
                );
            })}
        </section>
    );
}
