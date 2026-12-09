import { useState } from 'react';
import ApiRequestService from '../../dashboard/services/ApiRequestService';
import ApiResponse, { ApiResponseSingle, RequestConfig } from '../../dashboard/props/ApiResponses';
import VoucherPass, { VoucherPassTransaction, VoucherPassVoucher } from '../props/models/VoucherPass';

export type VoucherPassFilters = { state: VoucherPass['state']; page: number; per_page: number };

class VoucherPassService {
    public constructor(private apiRequest = new ApiRequestService<VoucherPass>()) {}

    public list(filters: Partial<VoucherPassFilters>, config?: RequestConfig): Promise<ApiResponse<VoucherPass>> {
        return this.apiRequest.get('/platform/voucher-passes', filters, config);
    }

    public get(id: string, config?: RequestConfig): Promise<ApiResponseSingle<VoucherPass>> {
        return this.apiRequest.get(`/platform/voucher-passes/${encodeURIComponent(id)}`, {}, config);
    }

    public listVouchers(
        id: number,
        filters: { page?: number },
        config?: RequestConfig,
    ): Promise<ApiResponse<VoucherPassVoucher>> {
        return this.apiRequest.get(`/platform/voucher-passes/${id}/vouchers`, filters, config);
    }

    public listTransactions(
        id: number,
        filters: { page?: number; per_page?: number },
        config?: RequestConfig,
    ): Promise<ApiResponse<VoucherPassTransaction>> {
        return this.apiRequest.get(`/platform/voucher-passes/${id}/transactions`, filters, config);
    }
}

export function useVoucherPassService() {
    return useState(() => new VoucherPassService())[0];
}
