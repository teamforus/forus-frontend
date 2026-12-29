import ApiResponse, { ApiResponseSingle, RequestConfig, ResponseSimple } from '../../dashboard/props/ApiResponses';
import { useState } from 'react';
import ApiRequestService from '../../dashboard/services/ApiRequestService';
import Reservation from '../../dashboard/props/models/Reservation';

type ReservationResult<T> = { data: T; id?: never; checkout_url?: never } | { id: number; checkout_url: string };

export class ProductReservationService<T = Reservation> {
    /**
     * @param apiRequest
     */
    public constructor(protected apiRequest: ApiRequestService<T> = new ApiRequestService<T>()) {}

    /**
     * Url prefix
     *
     * @param data
     */
    public prefix = '/platform/product-reservations';

    /**
     * Fetch list
     */
    public list(data: object = {}, config: RequestConfig = {}): Promise<ApiResponse<T>> {
        return this.apiRequest.get(`${this.prefix}`, data, config);
    }

    public read(id: number, config: RequestConfig = {}): Promise<ApiResponseSingle<T>> {
        return this.apiRequest.get(`${this.prefix}/${id}`, {}, config);
    }

    public validateFields(data: object, config: RequestConfig = {}): Promise<null> {
        return this.apiRequest.post(`${this.prefix}/validate-fields`, data, config);
    }

    public validateAddress(data: object, config: RequestConfig = {}): Promise<null> {
        return this.apiRequest.post(`${this.prefix}/validate-address`, data, config);
    }

    public reserve(data: object): Promise<ResponseSimple<ReservationResult<T>>> {
        return this.apiRequest.post(`${this.prefix}`, data);
    }

    public cancel(id: number, values = {}): Promise<ApiResponseSingle<T>> {
        return this.apiRequest.post(`${this.prefix}/${id}/cancel`, values);
    }

    public checkoutExtra(id: number): Promise<ResponseSimple<{ url: string }>> {
        return this.apiRequest.post(`${this.prefix}/${id}/extra-payment/checkout`);
    }
}

export function useProductReservationService(): ProductReservationService {
    return useState(new ProductReservationService())[0];
}
