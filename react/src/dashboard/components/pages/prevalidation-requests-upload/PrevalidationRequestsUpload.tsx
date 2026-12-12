import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import classNames from 'classnames';
import { NumberParam, useQueryParam } from 'use-query-params';
import useActiveOrganization from '../../../hooks/useActiveOrganization';
import useTranslate from '../../../hooks/useTranslate';
import useLatestRequest from '../../../hooks/useLatestRequest';
import usePushApiError from '../../../hooks/usePushApiError';
import useBeforeUnload from '../../../hooks/useBeforeUnload';
import StateNavLink from '../../../modules/state_router/StateNavLink';
import { DashboardRoutes } from '../../../modules/state_router/RouterBuilder';
import OrganizationsNoPermissions from '../organizations-no-permissions/OrganizationsNoPermissions';
import { useFundService } from '../../../services/FundService';
import { useFileService } from '../../../services/FileService';
import { useRecordTypeService } from '../../../services/RecordTypeService';
import Fund from '../../../props/models/Fund';
import RecordType from '../../../props/models/RecordType';
import { Permission } from '../../../props/models/Organization';
import { hasPermission } from '../../../helpers/utils';
import { fileSize } from '../../../helpers/string';
import { Button } from '../../elements/button/Button';
import Card from '../../elements/card/Card';
import InfoBox from '../../elements/info-box/InfoBox';
import LoadingCard from '../../elements/loading-card/LoadingCard';
import FormGroupInfo from '../../elements/forms/elements/FormGroupInfo';
import TranslateHtml from '../../elements/translate-html/TranslateHtml';
import SelectControl from '../../elements/select-control/SelectControl';
import SelectControlOptionsFund from '../../elements/select-control/templates/SelectControlOptionsFund';
import BatchProgress from '../../../modules/batch-progress/BatchProgress';
import PrevalidationRequestErrorsCard from './elements/PrevalidationRequestErrorsCard';
import PrevalidationRequestPreviewCard from './elements/PrevalidationRequestPreviewCard';
import PrevalidationRequestResultsCard from './elements/PrevalidationRequestResultsCard';
import usePrevalidationRequestValidation from './hooks/usePrevalidationRequestValidation';
import usePrevalidationRequestUpload from './hooks/usePrevalidationRequestUpload';
import { parsePrevalidationRequestCsv } from './helpers/parsePrevalidationRequestCsv';
import { PrevalidationRequestCsv, PrevalidationRequestCsvError } from './types';

export default function PrevalidationRequestsUpload() {
    const organization = useActiveOrganization();

    if (!organization?.allow_prevalidation_requests) {
        return <OrganizationsNoPermissions />;
    }

    return <PrevalidationRequestsUploadContent key={organization.id} organizationId={organization.id} />;
}

function PrevalidationRequestsUploadContent({ organizationId }: { organizationId: number }) {
    const translate = useTranslate();
    const pushApiError = usePushApiError();
    const runFileRequest = useLatestRequest();
    const runCatalogRequest = useLatestRequest();

    const fundService = useFundService();
    const fileService = useFileService();
    const recordTypeService = useRecordTypeService();

    const [fundId, setFundId] = useQueryParam('fund_id', NumberParam);

    const [file, setFile] = useState<File>(null);
    const [funds, setFunds] = useState<Fund[]>(null);
    const [parsing, setParsing] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);
    const [csv, setCsv] = useState<PrevalidationRequestCsv>(null);
    const [catalogLoading, setCatalogLoading] = useState(true);
    const [errors, setErrors] = useState<PrevalidationRequestCsvError[]>([]);
    const [recordTypes, setRecordTypes] = useState<RecordType[]>(null);

    const inputRef = useRef<HTMLInputElement>(null);

    const fund = useMemo(() => funds?.find((fund) => fund.id === fundId) || funds?.[0], [fundId, funds]);

    const criteriaRecordTypeKeys = useMemo(() => {
        return (recordTypes || []).filter((recordType) => recordType.criteria).map((recordType) => recordType.key);
    }, [recordTypes]);

    const upload = usePrevalidationRequestUpload(organizationId);
    const validation = usePrevalidationRequestValidation(organizationId);

    const { reset: resetValidation } = validation;

    const allErrors = [...errors, ...validation.errors];
    const canSelect = !catalogLoading && !!fund && !parsing && !validation.validating && !upload.results;

    useBeforeUnload(validation.validating || upload.uploading);

    const selectFile = useCallback(
        (selectedFile?: File) => {
            if (!canSelect) {
                return;
            }

            setCsv(null);
            setErrors([]);
            setFile(selectedFile || null);
            resetValidation();

            if (!selectedFile) {
                return;
            }

            if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
                setErrors([{ message: translate('prevalidation_requests.upload.errors.file_type') }]);
                return;
            }

            runFileRequest(
                () =>
                    selectedFile
                        .text()
                        .then((text) => parsePrevalidationRequestCsv(text, fund, criteriaRecordTypeKeys, translate)),
                {
                    onStart: () => setParsing(true),
                    onSuccess: (result) => {
                        setCsv(result);
                        setErrors(result.errors);
                    },
                    onError: () =>
                        setErrors([{ message: translate('prevalidation_requests.upload.errors.read_failed') }]),
                    onFinally: () => setParsing(false),
                },
            );
        },
        [canSelect, criteriaRecordTypeKeys, fund, resetValidation, runFileRequest, translate],
    );

    const changeFund = useCallback(
        (id: number) => {
            setCsv(null);
            setFile(null);
            setErrors([]);
            resetValidation();
            setFundId(id);
        },
        [resetValidation, setFundId],
    );

    const downloadTemplate = useCallback(() => {
        fileService.downloadFile(
            `${fund.key || 'fund'}_sample.csv`,
            fundService.sampleCSVForPrevalidationRequest(fund),
        );
    }, [fileService, fund, fundService]);

    useEffect(() => {
        runCatalogRequest(
            () =>
                Promise.all([
                    fundService.list(organizationId, { state: 'active_paused_and_closed', per_page: 100 }),
                    recordTypeService.list(),
                ]),
            {
                onStart: () => setCatalogLoading(true),
                onSuccess: ([fundsResponse, recordTypesResponse]) => {
                    setFunds(
                        fundsResponse.data.data.filter((fund) =>
                            hasPermission(fund.organization, Permission.VALIDATE_RECORDS),
                        ),
                    );
                    setRecordTypes(recordTypesResponse.data);
                },
                onError: pushApiError,
                onFinally: () => setCatalogLoading(false),
            },
        );
    }, [fundService, organizationId, pushApiError, recordTypeService, runCatalogRequest]);

    const backToOverview = (className: string) => (
        <StateNavLink
            name={DashboardRoutes.PREVALIDATION_REQUESTS}
            params={{ organizationId }}
            query={fund ? { fund_id: fund.id } : {}}
            activeExact
            dataDusk="backToOverviewButton"
            className={className}>
            {translate('prevalidation_requests.upload.buttons.back_to_overview')}
        </StateNavLink>
    );

    return (
        <div data-dusk="prevalidationRequestsUploadPage">
            <div className="block block-breadcrumbs">
                <StateNavLink
                    name={DashboardRoutes.PREVALIDATION_REQUESTS}
                    params={{ organizationId }}
                    activeExact
                    className="breadcrumb-item">
                    {translate('prevalidation_requests.header.title')}
                </StateNavLink>

                <div className="breadcrumb-item active">{translate('prevalidation_requests.upload.title')}</div>
            </div>

            <input
                hidden
                ref={inputRef}
                type="file"
                accept=".csv,text/csv"
                data-dusk="inputUpload"
                disabled={!canSelect}
                onChange={(event) => {
                    selectFile(event.target.files?.[0]);
                    event.target.value = '';
                }}
            />

            {catalogLoading ? (
                <LoadingCard />
            ) : upload.uploading ? (
                <Card
                    title={translate('prevalidation_requests.upload.uploading')}
                    section={false}
                    footerType="primary"
                    footer={
                        <div className="button-group flex-center">
                            <Button
                                text={translate('prevalidation_requests.upload.buttons.stop')}
                                disabled={upload.stopping}
                                onClick={upload.stop}
                            />
                        </div>
                    }>
                    <BatchProgress
                        processed={upload.processed}
                        total={upload.total}
                        timing={upload.timing}
                        status={
                            upload.stopping
                                ? translate('prevalidation_requests.upload.stopping')
                                : translate('prevalidation_requests.upload.upload_progress', {
                                      processed: upload.processed,
                                      total: upload.total,
                                  })
                        }
                    />
                </Card>
            ) : upload.results ? (
                <PrevalidationRequestResultsCard
                    csv={csv}
                    results={upload.results}
                    footer={<div className="button-group flex-center">{backToOverview('button button-primary')}</div>}
                />
            ) : validation.validating ? (
                <Card
                    title={translate('prevalidation_requests.upload.validating')}
                    section={false}
                    footerType="primary"
                    footer={
                        <div className="button-group flex-center">
                            <Button
                                text={translate('prevalidation_requests.upload.buttons.cancel_validation')}
                                onClick={resetValidation}
                            />
                        </div>
                    }>
                    <BatchProgress
                        processed={validation.checked}
                        total={csv.rows.length}
                        timing={validation.timing}
                        status={translate('prevalidation_requests.upload.validation_progress', {
                            checked: validation.checked,
                            total: csv.rows.length,
                        })}
                    />
                </Card>
            ) : allErrors.length > 0 ? (
                <PrevalidationRequestErrorsCard
                    errors={allErrors}
                    footer={
                        <div className="button-group flex-center">
                            <Button
                                text={translate('prevalidation_requests.upload.buttons.back')}
                                dusk="backToSelectButton"
                                onClick={() => selectFile()}
                            />

                            <Button
                                type="primary"
                                icon="upload"
                                text={translate('prevalidation_requests.upload.buttons.choose_another')}
                                onClick={() => inputRef.current?.click()}
                            />
                        </div>
                    }
                />
            ) : validation.validated ? (
                <PrevalidationRequestPreviewCard
                    csv={csv}
                    fundName={fund.name}
                    fileName={file.name}
                    footer={
                        <div className="button-group flex-center">
                            <Button
                                text={translate('prevalidation_requests.upload.buttons.back')}
                                onClick={resetValidation}
                            />

                            <Button
                                type="primary"
                                icon="upload"
                                dusk="uploadFileButton"
                                text={translate('prevalidation_requests.upload.buttons.upload')}
                                onClick={() => upload.start(csv, fund.id, file)}
                            />
                        </div>
                    }
                />
            ) : (
                <Card
                    title={translate('prevalidation_requests.upload.title')}
                    section={false}
                    footerType="primary"
                    footer={
                        <div className="button-group flex-center">
                            {backToOverview('button button-default')}

                            <Button
                                type="primary"
                                icon="check-circle-outline"
                                dusk="validateFileButton"
                                text={translate('prevalidation_requests.upload.buttons.validate')}
                                disabled={!canSelect || !csv?.rows.length || !!csv.errors.length}
                                onClick={() => validation.validate(csv, fund.id)}
                            />
                        </div>
                    }>
                    {funds?.length === 0 ? (
                        <div className="card-section">
                            <InfoBox iconType="warning" iconColor="warning">
                                <p>{translate('prevalidation_requests.upload.no_funds')}</p>
                            </InfoBox>
                        </div>
                    ) : (
                        <div className="card-section">
                            <div className="form">
                                <div className="form-group">
                                    <div className="form-label">
                                        {translate('prevalidation_requests.upload.labels.fund')}
                                    </div>

                                    <FormGroupInfo info={<TranslateHtml i18n={'csv_upload.tooltips.funds'} />}>
                                        <SelectControl
                                            className="flex-grow"
                                            value={fund?.id}
                                            propKey={'id'}
                                            onChange={(id: number) => changeFund(id)}
                                            options={funds}
                                            allowSearch={false}
                                            disabled={parsing}
                                            optionsComponent={SelectControlOptionsFund}
                                            dusk="selectFund"
                                        />
                                    </FormGroupInfo>
                                </div>
                            </div>
                        </div>
                    )}

                    {parsing ? (
                        <LoadingCard
                            type="card-section"
                            description={translate('prevalidation_requests.upload.parsing')}
                        />
                    ) : (
                        fund && (
                            <div className="card-section">
                                <div
                                    className={classNames('block block-csv', isDragOver && 'on-dragover')}
                                    onDragOver={(event) => {
                                        event.preventDefault();

                                        if (canSelect) {
                                            setIsDragOver(true);
                                        }
                                    }}
                                    onDragLeave={() => setIsDragOver(false)}
                                    onDrop={(event) => {
                                        event.preventDefault();
                                        setIsDragOver(false);
                                        selectFile(event.dataTransfer.files[0]);
                                    }}>
                                    <div className="csv-inner">
                                        <div
                                            className="csv-upload-btn"
                                            role="button"
                                            tabIndex={canSelect ? 0 : -1}
                                            aria-disabled={!canSelect}
                                            onClick={() => canSelect && inputRef.current?.click()}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Enter' || event.key === ' ') {
                                                    event.preventDefault();

                                                    if (canSelect) {
                                                        inputRef.current?.click();
                                                    }
                                                }
                                            }}>
                                            <div className="csv-upload-icon">
                                                <em className="mdi mdi-upload" />
                                            </div>

                                            <div className="csv-upload-text">
                                                {translate('csv_upload.labels.upload')}
                                                <br />
                                                <span>{translate('csv_upload.labels.swipe')}</span>
                                            </div>
                                        </div>

                                        <div className="button-group flex-center">
                                            <Button
                                                icon="file-table-outline"
                                                disabled={!canSelect}
                                                text={translate('prevalidation_requests.upload.buttons.template')}
                                                onClick={downloadTemplate}
                                            />

                                            <Button
                                                type="primary"
                                                icon="upload"
                                                dusk="selectFileButton"
                                                disabled={!canSelect}
                                                text={translate('prevalidation_requests.upload.buttons.choose_file')}
                                                onClick={() => inputRef.current?.click()}
                                            />
                                        </div>

                                        {file && csv && (
                                            <div className="csv-upload-actions">
                                                <div className="block block-file">
                                                    <div className="block-file-details">
                                                        <div className="file-icon">
                                                            <em className="mdi mdi-file-document-outline" />
                                                        </div>

                                                        <div className="file-details">
                                                            <div className="file-name">{file.name}</div>
                                                            <div className="file-size">{fileSize(file.size)}</div>
                                                        </div>

                                                        <div
                                                            className="file-remove mdi mdi-close"
                                                            role="button"
                                                            tabIndex={0}
                                                            aria-label={translate(
                                                                'prevalidation_requests.upload.buttons.remove_file',
                                                            )}
                                                            onClick={() => selectFile()}
                                                            onKeyDown={(event) => {
                                                                if (event.key === 'Enter' || event.key === ' ') {
                                                                    event.preventDefault();
                                                                    selectFile();
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                </div>

                                                <InfoBox>
                                                    <p>
                                                        {translate('prevalidation_requests.upload.parsed', {
                                                            count: csv.rows.length,
                                                            file: file.name,
                                                            interpolation: { escapeValue: false },
                                                        })}
                                                    </p>
                                                </InfoBox>

                                                {csv.warnings.map((warning, index) => (
                                                    <InfoBox key={index} iconType="warning" iconColor="warning">
                                                        <p>{warning}</p>
                                                    </InfoBox>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    )}
                </Card>
            )}
        </div>
    );
}
