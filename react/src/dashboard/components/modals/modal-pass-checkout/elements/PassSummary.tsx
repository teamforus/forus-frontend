import React from 'react';
import useTranslate from '../../../../hooks/useTranslate';

export default function PassSummary({ lastFour, provider }: { lastFour: string; provider: string }) {
    const translate = useTranslate();

    return (
        <div className="block block-pass-summary">
            <div className="pass-summary-icon" aria-hidden="true">
                <em className="mdi mdi-card-bulleted-outline" />
            </div>

            <dl className="pass-summary-details">
                <div className="pass-summary-detail">
                    <dt className="pass-summary-label">{translate('modals.modal_pass_checkout.number')}</dt>
                    <dd className="pass-summary-value pass-summary-number">
                        <span aria-hidden="true">•••• •••• •••• {lastFour}</span>
                        <span className="wcag-hidden">
                            {translate('modals.modal_pass_checkout.masked_number', { digits: lastFour })}
                        </span>
                    </dd>
                </div>

                <div className="pass-summary-detail">
                    <dt className="pass-summary-label">{translate('modals.modal_pass_checkout.provider')}</dt>
                    <dd className="pass-summary-value">{provider}</dd>
                </div>
            </dl>
        </div>
    );
}
