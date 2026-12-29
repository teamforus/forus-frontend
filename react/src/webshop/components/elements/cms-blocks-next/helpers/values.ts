import { toString as stringValue } from 'lodash';
import { ImplementationCmsBlockValue } from '../../../../props/models/ImplementationCmsBlock';

export { stringValue };

const contentAlignments = ['left', 'center', 'right'] as const;

type ContentAlignment = (typeof contentAlignments)[number];

export function resolveContentAlignment(
    value: ImplementationCmsBlockValue | undefined,
    fallback: ContentAlignment = 'left',
): ContentAlignment {
    return contentAlignments.find((alignment) => alignment === value) ?? fallback;
}

export function valueIsTrue(value: ImplementationCmsBlockValue | undefined): boolean {
    return value === true || value === 1 || value === '1';
}
