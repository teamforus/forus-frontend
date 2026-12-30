import { useState } from 'react';
import ApiRequestService from './ApiRequestService';
import { ApiResponseSingle, RequestConfig, ResponseSimple } from '../props/ApiResponses';
import {
    CheckoutPaymentMethod,
    CheckoutPaymentRequest,
    CheckoutTransaction,
    PassBudgetVoucher,
    PassCheckoutPage,
    PassCheckoutSummary,
    PassProduct,
    PassReservation,
    QuotedVoucher,
    ReservationQuote,
} from '../props/models/PassCheckout';

export class PassCheckoutService {
    public constructor(protected apiRequest = new ApiRequestService()) {}

    private getPassUrl(passCode: string) {
        return `/platform/provider/voucher-passes/${encodeURIComponent(passCode)}`;
    }

    public getPassSummary(
        passCode: string,
        data: { organization_id: number },
        config: RequestConfig = {},
    ): Promise<ApiResponseSingle<PassCheckoutSummary>> {
        return this.apiRequest.get(this.getPassUrl(passCode), data, config);
    }

    public listBudgetVouchers(
        passCode: string,
        data: { organization_id: number; page: number; per_page: number },
        config: RequestConfig = {},
    ): Promise<ResponseSimple<PassCheckoutPage<PassBudgetVoucher>>> {
        return this.apiRequest.get(`${this.getPassUrl(passCode)}/budget-vouchers`, data, config);
    }

    public listProducts(
        passCode: string,
        data: { organization_id: number; page: number; per_page: number },
        config: RequestConfig = {},
    ): Promise<ResponseSimple<PassCheckoutPage<PassProduct>>> {
        return this.apiRequest.get(`${this.getPassUrl(passCode)}/products`, data, config);
    }

    public listVouchersForProduct(
        passCode: string,
        productId: number,
        data: { organization_id: number; page: number; per_page: number; checkout_price?: string },
        config: RequestConfig = {},
    ): Promise<ResponseSimple<PassCheckoutPage<QuotedVoucher>>> {
        return this.apiRequest.get(`${this.getPassUrl(passCode)}/products/${productId}/vouchers`, data, config);
    }

    public listReservations(
        passCode: string,
        data: { organization_id: number; page: number; per_page: number },
        config: RequestConfig = {},
    ): Promise<ResponseSimple<PassCheckoutPage<PassReservation>>> {
        return this.apiRequest.get(`${this.getPassUrl(passCode)}/reservations`, data, config);
    }

    public getReservationQuote(
        passCode: string,
        reservationId: number,
        data: { organization_id: number; checkout_price: string },
        config: RequestConfig = {},
    ): Promise<ApiResponseSingle<ReservationQuote>> {
        return this.apiRequest.get(`${this.getPassUrl(passCode)}/reservations/${reservationId}/quote`, data, config);
    }

    public listPaymentMethods(config: RequestConfig = {}): Promise<ApiResponseSingle<CheckoutPaymentMethod[]>> {
        return this.apiRequest.get('/platform/provider/payment-methods', {}, config);
    }

    public storeTransaction(
        passCode: string,
        data: CheckoutPaymentRequest & { organization_id: number },
    ): Promise<ApiResponseSingle<CheckoutTransaction>> {
        return this.apiRequest.post(`${this.getPassUrl(passCode)}/transactions`, data);
    }
}

export default function usePassCheckoutService() {
    return useState(() => new PassCheckoutService())[0];
}
