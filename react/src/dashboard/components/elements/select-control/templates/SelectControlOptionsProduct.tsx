import React from 'react';
import useThumbnailUrl from '../../../../hooks/useThumbnailUrl';
import type Media from '../../../../props/models/Media';
import type { SelectControlOptionsProp } from '../SelectControl';
import SelectControlOptions from './SelectControlOptions';

type ProductOption = {
    id: number;
    name: string;
    price_locale: string;
    photo: Pick<Media, 'sizes'> | null;
};

export default function SelectControlOptionsProduct<T extends ProductOption>(props: SelectControlOptionsProp<T>) {
    const thumbnailUrl = useThumbnailUrl();

    const renderProduct = (product: T) => (
        <span className="select-control-product">
            <img
                className="select-control-product-photo"
                src={product.photo?.sizes.thumbnail || thumbnailUrl('product')}
                alt=""
            />
            <span className="select-control-product-details">
                <span className="select-control-product-name" title={product.name}>
                    {product.name}
                </span>
                <span className="select-control-product-id">#{product.id}</span>
            </span>
            <span className="select-control-product-price">{product.price_locale}</span>
        </span>
    );

    return <SelectControlOptions {...props} renderOption={renderProduct} renderSelected={renderProduct} />;
}
