import React, { useMemo } from 'react';
import classNames from 'classnames';
import Markdown from '../../markdown/Markdown';
import Section from '../../sections/Section';
import ImplementationCmsBlock from '../../../../props/models/ImplementationCmsBlock';
import useAssetUrl from '../../../../hooks/useAssetUrl';
import { resolveContentAlignment, stringValue, valueIsTrue } from '../helpers/values';
import { cmsSectionClassName, cmsSectionStyle } from '../helpers/section';

const columnOptions = [1, 2, 3, 4];

export default function CmsCardsBlockNext({ block }: { block: ImplementationCmsBlock }) {
    const assetUrl = useAssetUrl();

    const values = block.values || {};
    const title = stringValue(values.section_title);
    const CardTitleTag = title ? 'h3' : 'h2';
    const descriptionHtml = block.values_html?.section_description || '';

    const columnsValue = Number(values.columns || 3);
    const columns = columnOptions.includes(columnsValue) ? columnsValue : 3;
    const alignment = resolveContentAlignment(values.content_alignment, 'center');

    const cards = useMemo(() => {
        return (block.items || [])
            .filter((item) => item.item_type_key === 'card')
            .map((item) => {
                const itemValues = item.values || {};
                const sizes = item.media?.image?.sizes;

                return {
                    id: item.id,
                    title: stringValue(itemValues.title),
                    url: stringValue(itemValues.url),
                    targetBlank: valueIsTrue(itemValues.target_blank),
                    imageUrl: sizes?.thumbnail || sizes?.public || sizes?.large,
                };
            })
            .filter((card) => card.title && card.url);
    }, [block.items]);
    if (!title && !descriptionHtml && cards.length === 0) {
        return null;
    }

    return (
        <Section type={'cms-next'} style={cmsSectionStyle(values)} className={cmsSectionClassName(values)}>
            <div
                className={classNames(
                    'block block-cms-cards',
                    columns === 1 && 'block-cms-cards-1-column',
                    columns === 2 && 'block-cms-cards-2-columns',
                    columns === 3 && 'block-cms-cards-3-columns',
                    columns === 4 && 'block-cms-cards-4-columns',
                    alignment === 'left' && 'block-cms-cards-align-left',
                    alignment === 'center' && 'block-cms-cards-align-center',
                    alignment === 'right' && 'block-cms-cards-align-right',
                )}>
                {(title || descriptionHtml) && (
                    <div className="cms-cards-header">
                        {title && <h2 className="cms-cards-title">{title}</h2>}

                        {descriptionHtml && (
                            <Markdown className="cms-cards-description" content={descriptionHtml} align={alignment} />
                        )}
                    </div>
                )}

                {cards.length > 0 && (
                    <div className="cms-cards-items">
                        {cards.map((card) => (
                            <a
                                key={card.id}
                                className="cms-cards-card"
                                href={card.url}
                                target={card.targetBlank ? '_blank' : undefined}
                                rel={card.targetBlank ? 'noreferrer' : undefined}>
                                <img
                                    className="cms-cards-card-image"
                                    src={
                                        card.imageUrl || assetUrl('/assets/img/placeholders/organization-thumbnail.png')
                                    }
                                    alt=""
                                />
                                <CardTitleTag className="cms-cards-card-title">{card.title}</CardTitleTag>
                            </a>
                        ))}
                    </div>
                )}
            </div>
        </Section>
    );
}
