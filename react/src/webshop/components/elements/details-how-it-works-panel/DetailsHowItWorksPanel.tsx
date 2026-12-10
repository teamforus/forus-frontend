import React from 'react';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import PaneGroupPanel from '../block-panel-group/PaneGroupPanel';
import Markdown from '../markdown/Markdown';

export default function DetailsHowItWorksPanel({ html }: { html: string | null }) {
    const translate = useTranslate();

    return html?.trim() ? (
        <PaneGroupPanel title={translate('voucher.how_it_works.title')}>
            <Markdown content={html} />
        </PaneGroupPanel>
    ) : null;
}
