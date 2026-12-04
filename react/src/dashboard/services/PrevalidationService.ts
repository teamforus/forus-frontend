import { useState } from 'react';
import ApiRequestService from './ApiRequestService';
import ApiResponse, { ApiResponseSingle, RequestConfig, ResponseSimple } from '../props/ApiResponses';
import Prevalidation from '../props/models/Prevalidation';
import { ConfigurableTableColumn } from '../components/pages/vouchers/hooks/useConfigurableTable';
import { ExportFieldGroupProp } from '../components/modals/ModalExportDataSelect';

export class PrevalidationService<T = Prevalidation> {
    /**
     * @param apiRequest
     */
    public constructor(protected apiRequest: ApiRequestService<T> = new ApiRequestService<T>()) {}

    /**
     * Url prefix
     *
     * @param data
     */
    public prefix = '/platform/organizations';

    public list(organization_id: number, filters: object = {}, config: RequestConfig = {}): Promise<ApiResponse<T>> {
        return this.apiRequest.get(`${this.prefix}/${organization_id}/prevalidations`, filters, config);
    }

    public store(organization_id: number, data: object = {}, fund_id: number = null): Promise<ApiResponseSingle<T>> {
        return this.apiRequest.post(`${this.prefix}/${organization_id}/prevalidations`, {
            data: data,
            fund_id: fund_id,
        });
    }

    public storeBatch(
        organization_id: number,
        data: Array<{ [key: string]: string }>,
        fund_id: number = null,
        overwrite: Array<string> = [],
        top_up: Array<{ key: string | number; voucher_id: number }> = [],
        file?: object,
    ): Promise<T> {
        return this.apiRequest.post(`${this.prefix}/${organization_id}/prevalidations/collection`, {
            data: data,
            fund_id: fund_id,
            overwrite: overwrite,
            top_up: top_up,
            file,
        });
    }

    public submitCollectionCheck<T>(
        organization_id: number,
        data: Array<object>,
        fund_id: number = null,
    ): Promise<ResponseSimple<T>> {
        return this.apiRequest.post(`${this.prefix}/${organization_id}/prevalidations/collection/hash`, {
            data: data,
            fund_id: fund_id,
        });
    }

    public destroy(organization_id: number, code: string): Promise<ApiResponseSingle<T>> {
        return this.apiRequest.delete(`${this.prefix}/${organization_id}/prevalidations/${code}`);
    }

    public export(organization_id: number, filters: object = {}): Promise<ResponseSimple<ArrayBuffer>> {
        return this.apiRequest.get(`${this.prefix}/${organization_id}/prevalidations/export`, filters, {
            responseType: 'arraybuffer',
        });
    }

    public exportFields(organization_id: number): Promise<ApiResponseSingle<Array<ExportFieldGroupProp>>> {
        return this.apiRequest.get(`${this.prefix}/${organization_id}/prevalidations/export-fields`);
    }

    public getColumns(headers: Array<string>, typesByKey: object): Array<ConfigurableTableColumn> {
        const list = ['code', 'fund', 'employee', ...headers, 'active', 'exported'];
        const listHasTooltip = ['code', 'fund', 'employee', 'active', 'exported'];

        return list.map((key) => ({
            key,
            label: typesByKey?.[key] || `prevalidated_table.labels.${key}`,
            tooltip: listHasTooltip.includes(key)
                ? {
                      key: key,
                      title: typesByKey?.[key] || `prevalidated_table.labels.${key}`,
                      description: typesByKey?.[key] || `prevalidated_table.tooltips.${key}`,
                  }
                : null,
        }));
    }
}

export function usePrevalidationService(): PrevalidationService {
    return useState(new PrevalidationService())[0];
}
