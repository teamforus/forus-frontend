import React from 'react';
import QrCode from '../../../../../dashboard/components/elements/qr-code/QrCode';
import { makeQrCodeContent } from '../../../../../dashboard/helpers/utils';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import { WebshopRoutes } from '../../../../modules/state_router/RouterBuilder';
import StateNavLink from '../../../../modules/state_router/StateNavLink';
import VoucherPass from '../../../../props/models/VoucherPass';
import Label from '../../../elements/label/Label';

export default function VoucherPassCards({
    pass,
    updating,
    onConfirmPassActivationChange,
}: {
    pass: VoucherPass;
    updating: boolean;
    onConfirmPassActivationChange: () => void;
}) {
    const translate = useTranslate();

    const code = pass.state === 'active' ? pass.code : null;
    const canBrowseOffers = pass.state === 'active' && pass.fund_ids.length > 0;
    const canChangeActivation = pass.can_deactivate || pass.can_reactivate;

    const records = [
        ['voucher_passes.number', code],
        ['voucher_passes.municipality', pass.owner_municipality_code],
        ['voucher_passes.details.name', pass.owner_name],
        ['voucher_passes.birth_date', pass.owner_birth_date_locale],
    ].filter(([, value]) => value);

    return (
        <div className="pass-cards">
            <div className="pass-details" style={{ backgroundColor: pass.style.background_color }}>
                <div className="pass-details-info">
                    <div className="pass-details-info-title" style={{ color: pass.style.text_color }}>
                        {pass.owner_name || pass.label || translate('voucher_passes.pass', { id: pass.id })}
                    </div>
                    <div className="pass-details-info-issuer" style={{ color: pass.style.text_color }}>
                        {pass.organization.name}
                    </div>

                    <div className="pass-details-info-labels">
                        {pass.owner_name && pass.label && (
                            <Label
                                style={{
                                    backgroundColor: pass.style.label_background_color,
                                    color: pass.style.label_text_color,
                                }}>
                                {pass.label}
                            </Label>
                        )}

                        <Label type={pass.state === 'active' ? 'success' : 'light'}>{pass.state_locale}</Label>
                    </div>
                </div>

                {records.length > 0 && (
                    <div className="pass-details-records">
                        <div className="pass-details-records-title">{translate('voucher.details.records.title')}</div>

                        <div className="pass-details-records-list">
                            {records.map(([label, value]) => (
                                <div className="pass-details-records-item" key={label}>
                                    <div className="pass-details-records-item-label">{translate(label)}</div>
                                    <div className="pass-details-records-item-value">{value}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {(code || canBrowseOffers || canChangeActivation) && (
                <div className="pass-actions" style={{ backgroundColor: pass.style.background_color }}>
                    {code && (
                        <div className="pass-actions-qr">
                            <QrCode
                                padding={5}
                                className="block-qr-code-pass"
                                value={makeQrCodeContent('pass', code)}
                                qrCodeAttrs={{
                                    role: 'img',
                                    'aria-label': translate('voucher_passes.details.qr_label', { code }),
                                }}
                            />
                        </div>
                    )}

                    <div className="pass-actions-buttons">
                        {canBrowseOffers && (
                            <StateNavLink
                                className="pass-actions-button"
                                name={WebshopRoutes.PRODUCTS}
                                query={{ fund_ids: pass.fund_ids }}>
                                <em className="mdi mdi-tag-heart-outline" aria-hidden="true" />
                                {translate('bookmarked_products.empty.button')}
                            </StateNavLink>
                        )}

                        {canChangeActivation && (
                            <button
                                type="button"
                                className="pass-actions-button"
                                disabled={updating}
                                onClick={onConfirmPassActivationChange}>
                                <em
                                    className={
                                        pass.can_reactivate
                                            ? 'mdi mdi-credit-card-check-outline'
                                            : 'mdi mdi-credit-card-lock-outline'
                                    }
                                    aria-hidden="true"
                                />
                                {translate(
                                    pass.can_reactivate
                                        ? 'voucher_passes.details.found_pass'
                                        : 'voucher_passes.details.lost_pass',
                                )}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
