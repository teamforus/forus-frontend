import React, { useMemo } from 'react';
import classNames from 'classnames';
import Markdown from '../../markdown/Markdown';
import Section from '../../sections/Section';
import ImplementationCmsBlock from '../../../../props/models/ImplementationCmsBlock';
import useAssetUrl from '../../../../hooks/useAssetUrl';
import { stringValue, valueIsTrue } from '../helpers/values';
import { cmsSectionClassName, cmsSectionStyle } from '../helpers/section';

const columnOptions = [1, 2, 3, 4];
const contentAlignments = ['left', 'center', 'right'] as const;

type ContentAlignment = (typeof contentAlignments)[number];

export default function CmsCardsBlockNext({ block }: { block: ImplementationCmsBlock }) {
    const assetUrl = useAssetUrl();

    const values = block.values || {};
    const valuesHtml = block.values_html || {};
    const title = stringValue(values.section_title);
    const descriptionHtml = valuesHtml.section_description || '';
    const columnsValue = Number(values.columns || 3);
    const columns = columnOptions.includes(columnsValue) ? columnsValue : 3;
    const contentAlignment = stringValue(values.content_alignment);
    const alignment: ContentAlignment = contentAlignments.find((value) => value === contentAlignment) || 'center';
    const CardTitleTag = title ? 'h3' : 'h2';

    const cards = useMemo(() => {
        return (block.items || [])
            .filter((item) => item.item_type_key === 'card')
            .map((item) => {
                const itemValues = item.values || {};
                const image = item.media?.image;

                return {
                    id: item.id,
                    title: stringValue(itemValues.title),
                    link: stringValue(itemValues.link),
                    targetBlank: valueIsTrue(itemValues.button_target_blank),
                    imageUrl: image?.sizes?.thumbnail || image?.sizes?.public || image?.sizes?.original,
                };
            })
            .filter((card) => card.title && card.link);
    }, [block.items]);

    if (!title && !descriptionHtml && cards.length === 0) {
        return null;
    }

    return (
        <Section type={'cms-next'} style={cmsSectionStyle(values)} className={cmsSectionClassName(values)}>
            <div
                className={classNames(
                    'block block-cms-cards',
                    columns === 1 ? 'block-cms-cards-1-column' : `block-cms-cards-${columns}-columns`,
                    `block-cms-cards-align-${alignment}`,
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
                                href={card.link}
                                target={card.targetBlank ? '_blank' : undefined}
                                rel={card.targetBlank ? 'noreferrer' : undefined}>
                                <div className="cms-cards-card-media">
                                    <img
                                        className="cms-cards-card-media-img"
                                        src={
                                            card.imageUrl ||
                                            assetUrl('/assets/img/placeholders/organization-thumbnail.png')
                                        }
                                        alt=""
                                    />
                                </div>
                                <div className="cms-cards-card-details">
                                    <CardTitleTag className="cms-cards-card-title">{card.title}</CardTitleTag>
                                </div>
                            </a>
                        ))}
                    </div>
                )}
            </div>
        </Section>
    );
}
