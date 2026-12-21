import React from 'react';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import useAssetUrl from '../../../../hooks/useAssetUrl';
import VoucherPass from '../../../../props/models/VoucherPass';
import Label from '../../../elements/label/Label';
import StateNavLink from '../../../../modules/state_router/StateNavLink';
import { WebshopRoutes } from '../../../../modules/state_router/RouterBuilder';

export default function VoucherPassCard({ pass }: { pass: VoucherPass }) {
    const assetUrl = useAssetUrl();
    const translate = useTranslate();

    const style = pass.style;
    const passIdLabel = translate('voucher_passes.pass', { id: pass.id });
    const title = pass.owner_name || pass.label || passIdLabel;
    const identifier = pass.code ? `${translate('voucher_passes.number')} ${pass.code}` : passIdLabel;
    const linkLabel = [...new Set([title, pass.label, identifier].filter(Boolean))].join(', ');

    const details = [
        [translate('voucher_passes.birth_date'), pass.owner_birth_date_locale],
        [translate('voucher_passes.number'), pass.code],
        [translate('voucher_passes.municipality'), pass.owner_municipality_code],
    ].filter(([, value]) => value);

    return (
        <StateNavLink
            name={WebshopRoutes.VOUCHER_PASS}
            params={{ id: pass.id }}
            className="voucher-pass-item"
            dataAttributes={{
                'aria-label': linkLabel,
                style: {
                    '--voucher-pass-background': style.background_color,
                    '--voucher-pass-color': style.text_color,
                },
            }}>
            <div className="voucher-pass-logo">
                <img className="voucher-pass-logo-image" src={assetUrl('/assets/img/voucher-pass-logo.svg')} alt="" />
            </div>

            <div className="voucher-pass-content">
                <div className="voucher-pass-header">
                    <h2 className="voucher-pass-title">{title}</h2>

                    <div className="voucher-pass-labels">
                        {pass.owner_name && pass.label && (
                            <Label
                                className="voucher-pass-label"
                                style={{
                                    backgroundColor: style.label_background_color,
                                    color: style.label_text_color,
                                }}>
                                {pass.label}
                            </Label>
                        )}

                        <Label className="voucher-pass-label" type={pass.state === 'active' ? 'success' : 'light'}>
                            {pass.state_locale}
                        </Label>
                    </div>
                </div>

                {details.length > 0 && (
                    <dl className="voucher-pass-details">
                        {details.map(([label, value]) => (
                            <div key={label}>
                                <dt className="voucher-pass-detail-label">{label}</dt>
                                <dd className="voucher-pass-detail-value">{value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
            </div>
        </StateNavLink>
    );
}
