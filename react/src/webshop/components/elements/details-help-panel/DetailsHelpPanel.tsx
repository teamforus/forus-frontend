import React from 'react';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import PaneGroupPanel from '../block-panel-group/PaneGroupPanel';

export default function DetailsHelpPanel({ email, phone }: { email: string | null; phone: string | null }) {
    const translate = useTranslate();

    return (
        <PaneGroupPanel title={translate('voucher.help.title')} openByDefault={false}>
            <div className="block block-details-help">
                <div className="details-help-title">{translate('voucher.help.description')}</div>

                <div className="details-help-props">
                    <div className="details-help-prop">
                        <div className="details-help-prop-label">{translate('voucher.help.email')}</div>
                        <div className="details-help-prop-value details-help-prop-value-link">{email}</div>
                    </div>

                    <div className="details-help-prop">
                        <div className="details-help-prop-label">{translate('voucher.help.phone')}</div>
                        <div className="details-help-prop-value">{phone}</div>
                    </div>
                </div>
            </div>
        </PaneGroupPanel>
    );
}
