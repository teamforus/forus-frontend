import React, { Fragment } from 'react';
import useTranslate from '../../../../../../dashboard/hooks/useTranslate';
import useAssetUrl from '../../../../../hooks/useAssetUrl';
import type { ProductReservationPassOption } from '../../../../../props/models/ProductReservationOptions';

function PassDetails({ pass }: { pass: ProductReservationPassOption }) {
    const assetUrl = useAssetUrl();
    const translate = useTranslate();

    const holder = [pass.first_name, pass.last_name].filter(Boolean).join(' ');

    const details = [
        [translate('voucher_passes.birth_date'), pass.owner_birth_date_locale],
        [translate('voucher_passes.number'), pass.code],
        [translate('voucher_passes.municipality'), pass.owner_municipality_code],
    ].filter(([, value]) => value);

    return (
        <Fragment>
            <span
                className="voucher-pass-logo"
                style={{ backgroundColor: pass.style.background_color, color: pass.style.text_color }}>
                <img className="voucher-pass-logo-image" src={assetUrl('/assets/img/voucher-pass-logo.svg')} alt="" />
            </span>

            <span className="voucher-pass-content">
                <span className="voucher-pass-header">
                    <strong className="voucher-pass-title">{holder || pass.label || pass.code}</strong>

                    <span className="voucher-pass-labels">
                        {holder && pass.label && (
                            <span
                                className="label voucher-pass-label"
                                style={{
                                    backgroundColor: pass.style.label_background_color,
                                    color: pass.style.label_text_color,
                                }}>
                                {pass.label}
                            </span>
                        )}

                        <span className="label label-success voucher-pass-label">
                            {translate('voucher_passes.active')}
                        </span>
                    </span>
                </span>

                <span className="voucher-pass-details">
                    {details.map(([label, value]) => (
                        <span key={label}>
                            <span className="voucher-pass-detail-label">{label}</span>
                            <span className="voucher-pass-detail-value">{value}</span>
                        </span>
                    ))}
                </span>
            </span>
        </Fragment>
    );
}

export function SelectedPass({ pass, onChange }: { pass: ProductReservationPassOption; onChange: () => void }) {
    const translate = useTranslate();

    return (
        <section className="block block-voucher-passes block-voucher-passes-picker">
            <h4>{translate('modal_reserve_product.selected_pass')}</h4>

            <div
                className="voucher-pass-item voucher-pass-item-selected"
                data-dusk={`reservationSelectedPass${pass.id}`}>
                <PassDetails pass={pass} />

                <button
                    type="button"
                    className="button button-primary-outline button-sm"
                    data-dusk="reservationChangePass"
                    onClick={onChange}>
                    {translate('modal_reserve_product.change_pass')}
                </button>
            </div>
        </section>
    );
}

export default function ReservationPassPicker({
    passes,
    onSelect,
}: {
    passes: ProductReservationPassOption[];
    onSelect: (id: number) => void;
}) {
    const translate = useTranslate();

    const groups = [
        { type: 'owned', title: translate('voucher_passes.title') },
        { type: 'shared', title: translate('modal_reserve_product.shared_with_me') },
    ];

    return (
        <Fragment>
            {groups.map((group) => {
                const items = passes.filter((pass) => pass.access_type === group.type);

                if (!items.length) {
                    return null;
                }

                return (
                    <section
                        key={group.type}
                        className="block block-voucher-passes block-voucher-passes-picker"
                        data-dusk={`reservationPassGroup_${group.type}`}>
                        <h4>{group.title}</h4>

                        {items.map((pass) => (
                            <button
                                key={pass.id}
                                data-dusk={`reservationPass${pass.id}`}
                                type="button"
                                className="voucher-pass-item text-left"
                                onClick={() => onSelect(pass.id)}>
                                <PassDetails pass={pass} />
                            </button>
                        ))}
                    </section>
                );
            })}
        </Fragment>
    );
}
