import { useState } from 'react';
import ApiRequestService from './ApiRequestService';
import FundRequest, {
    FundRequestFormula,
    FundRequestProfileCopyPreview,
    HouseholdPreview,
} from '../props/models/FundRequest';
import ApiResponse, { ApiResponseSingle, RequestConfig, ResponseSimple } from '../props/ApiResponses';
import Note from '../props/models/Note';
import FundRequestRecord from '../props/models/FundRequestRecord';
import { ConfigurableTableColumn } from '../components/pages/vouchers/hooks/useConfigurableTable';
import { ExportFieldProp } from '../components/modals/ModalExportDataSelect';

export type FundRequestTotals = {
    all: number;
    pending: number;
    assigned: number;
    resolved: number;
    expired: number;
};

export type FundRequestApprovalPayload = {
    amount?: string | null;
    fund_amount_preset_id?: number | null;
    note?: string | null;
    copy_to_profile?: boolean;
};

export class FundRequestValidatorService<T = FundRequest> {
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

    public index(
        organizationId: number,
        data: object = {},
        config: RequestConfig = {},
    ): Promise<ApiResponse<FundRequest, { totals: FundRequestTotals }>> {
        return this.apiRequest.get(`${this.prefix}/${organizationId}/fund-requests`, data, config);
    }

    public exportFields(organization_id: number): Promise<ApiResponseSingle<Array<ExportFieldProp>>> {
        return this.apiRequest.get(`${this.prefix}/${organization_id}/fund-requests/export-fields`);
    }

    public export(organizationId: number, data: object = {}): Promise<ResponseSimple<ArrayBuffer>> {
        return this.apiRequest.get(`${this.prefix}/${organizationId}/fund-requests/export`, data, {
            responseType: 'arraybuffer',
        });
    }

    public read(organizationId: number, id: number): Promise<ApiResponseSingle<T>> {
        return this.apiRequest.get(`${this.prefix}/${organizationId}/fund-requests/${id}`);
    }

    public assignBySupervisor(organizationId: number, id: number, data: object = {}) {
        return this.apiRequest.patch(`${this.prefix}/${organizationId}/fund-requests/${id}/assign-employee`, data);
    }

    public resignAllEmployeesAsSupervisor(organizationId: number, id: number) {
        return this.apiRequest.patch<null>(`${this.prefix}/${organizationId}/fund-requests/${id}/resign-employee`);
    }

    public assign(organizationId: number, id: number) {
        return this.apiRequest.patch(`${this.prefix}/${organizationId}/fund-requests/${id}/assign`);
    }

    public resign(organizationId: number, id: number) {
        return this.apiRequest.patch(`${this.prefix}/${organizationId}/fund-requests/${id}/resign`);
    }

    public approve(organizationId: number, id: number, data: FundRequestApprovalPayload = {}) {
        return this.apiRequest.patch(`${this.prefix}/${organizationId}/fund-requests/${id}/approve`, data);
    }

    public formula(organizationId: number, id: number, data: object = {}): Promise<ResponseSimple<FundRequestFormula>> {
        return this.apiRequest.get(`${this.prefix}/${organizationId}/fund-requests/${id}/formula`, data);
    }

    public householdPreview(organizationId: number, id: number): Promise<ResponseSimple<HouseholdPreview>> {
        return this.apiRequest.get(`${this.prefix}/${organizationId}/fund-requests/${id}/household-preview`);
    }

    public householdApprove(
        organizationId: number,
        id: number,
        data: { preview_version: string; print_requested: boolean; note?: string | null },
    ) {
        return this.apiRequest.patch(`${this.prefix}/${organizationId}/fund-requests/${id}/household-approve`, data);
    }

    public profileCopyPreview(
        organizationId: number,
        id: number,
    ): Promise<ResponseSimple<FundRequestProfileCopyPreview>> {
        return this.apiRequest.get(`${this.prefix}/${organizationId}/fund-requests/${id}/profile-copy-preview`);
    }

    public decline(organizationId: number, id: number, data: object = {}) {
        return this.apiRequest.patch(`${this.prefix}/${organizationId}/fund-requests/${id}/decline`, data);
    }

    public disregard(organizationId: number, id: number, data: object = {}) {
        return this.apiRequest.patch(`${this.prefix}/${organizationId}/fund-requests/${id}/disregard`, data);
    }

    public disregardUndo(organizationId: number, id: number, data: object = {}) {
        return this.apiRequest.patch(`${this.prefix}/${organizationId}/fund-requests/${id}/disregard-undo`, data);
    }

    public appendRecord(
        organizationId: number,
        id: number,
        data: object = {},
    ): Promise<ApiResponseSingle<FundRequestRecord>> {
        return this.apiRequest.post(`${this.prefix}/${organizationId}/fund-requests/${id}/records`, data);
    }

    public updateRecord(organizationId: number, id: number, record_id: number, data: object = {}) {
        return this.apiRequest.patch(`${this.prefix}/${organizationId}/fund-requests/${id}/records/${record_id}`, data);
    }

    public requestRecordClarification(organizationId: number, id: number, data: object) {
        return this.apiRequest.post(`${this.prefix}/${organizationId}/fund-requests/${id}/clarifications`, data);
    }

    public updateRecordClarification(organizationId: number, id: number, clarificationId: number, data: object) {
        return this.apiRequest.patch(
            `${this.prefix}/${organizationId}/fund-requests/${id}/clarifications/${clarificationId}`,
            data,
        );
    }

    public closeRecordClarification(organizationId: number, id: number, clarificationId: number, data: object) {
        return this.apiRequest.post(
            `${this.prefix}/${organizationId}/fund-requests/${id}/clarifications/${clarificationId}/close`,
            data,
        );
    }

    public recordClarifications(organizationId: number, id: number, record_id: number) {
        return this.apiRequest.get(`${this.prefix}/${organizationId}/fund-requests/${id}/clarifications`, {
            fund_request_record_id: record_id,
        });
    }

    public notes(
        organizationId: number,
        id: number,
        data: object = {},
        config: RequestConfig = {},
    ): Promise<ApiResponse<Note>> {
        return this.apiRequest.get(`${this.prefix}/${organizationId}/fund-requests/${id}/notes`, data, config);
    }

    public noteDestroy(organizationId: number, id: number, note_id: number): Promise<ApiResponseSingle<null>> {
        return this.apiRequest.delete(`${this.prefix}/${organizationId}/fund-requests/${id}/notes/${note_id}`);
    }

    public storeNote(organizationId: number, id: number, data: object = {}): Promise<ApiResponseSingle<Note>> {
        return this.apiRequest.post(`${this.prefix}/${organizationId}/fund-requests/${id}/notes`, data);
    }

    public approveMissedRecords(organizationId: number, id: number, data: object = {}): Promise<ApiResponseSingle<T>> {
        return this.apiRequest.patch(
            `${this.prefix}/${organizationId}/fund-requests/${id}/approve-missed-records`,
            data,
        );
    }

    public getColumns(): Array<ConfigurableTableColumn> {
        const list = ['id', 'requester_email', 'fund_name', 'created_at', 'assignee_email', 'state'].filter(
            (item) => item,
        );

        return list.map((key) => ({
            key,
            label: `validation_requests.labels.${key}`,
            tooltip: {
                key: key,
                title: `validation_requests.labels.${key}`,
                description: `validation_requests.tooltips.${key}`,
            },
        }));
    }

    public getRecordsHasClarificationsColumns(): Array<ConfigurableTableColumn> {
        const list = ['type', 'value', 'source', 'state'].filter((item) => item);

        return list.map((key) => ({
            key,
            label: `validation_requests.labels.${key}`,
            tooltip: {
                key: key,
                title: `validation_requests.labels.${key}`,
                description: `validation_requests.tooltips.${key}`,
            },
        }));
    }

    public getRecordGroupsColumns(): Array<ConfigurableTableColumn> {
        const list = ['group_title'].filter((item) => item);

        return list.map((key) => ({
            key,
            label: `validation_requests.labels.${key}`,
            tooltip: {
                key: key,
                title: `validation_requests.labels.${key}`,
                description: `validation_requests.tooltips.${key}`,
            },
        }));
    }

    public getRecordsColumns(): Array<ConfigurableTableColumn> {
        const list = ['type', 'value', 'source', 'has_files', 'has_clarifications', 'state'].filter((item) => item);

        return list.map((key) => ({
            key,
            label: `validation_requests.labels.${key}`,
            tooltip: {
                key: key,
                title: `validation_requests.labels.${key}`,
                description: `validation_requests.tooltips.${key}`,
            },
        }));
    }

    public getRecordChangesColumns(): Array<ConfigurableTableColumn> {
        const list = ['new_value', 'old_value', 'employee', 'date_changed'].filter((item) => item);

        return list.map((key) => ({
            key,
            label: `validation_request_details.labels.${key}`,
            tooltip: {
                key: key,
                title: `validation_request_details.labels.${key}`,
                description: `validation_request_details.tooltips.${key}`,
            },
        }));
    }
}
export function useFundRequestValidatorService(): FundRequestValidatorService {
    return useState(new FundRequestValidatorService())[0];
}
