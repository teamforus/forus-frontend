import React from 'react';
import type { ProductUserDiscount } from '../../../../dashboard/props/models/Product';
import useTranslate from '../../../../dashboard/hooks/useTranslate';
import Label from '../label/Label';

export default function ProductDiscount({ discount }: { discount: ProductUserDiscount | null }) {
    const translate = useTranslate();

    return discount ? <Label type="primary">{translate('product.discount', { value: discount.value })}</Label> : null;
}
