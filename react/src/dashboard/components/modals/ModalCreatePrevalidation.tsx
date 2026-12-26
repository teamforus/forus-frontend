import React, { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ModalState } from '../../modules/modals/context/ModalContext';
import Prevalidation from '../../props/models/Prevalidation';
import RecordType from '../../props/models/RecordType';
import useFormBuilder from '../../hooks/useFormBuilder';
import { usePrevalidationService } from '../../services/PrevalidationService';
import Fund from '../../props/models/Fund';
import FundCriterion from '../../props/models/FundCriterion';
import DatePickerControl from '../elements/forms/controls/DatePickerControl';
import SelectControl from '../elements/select-control/SelectControl';
import PrevalidationRecord from '../../props/models/PrevalidationRecord';
import { ResponseError } from '../../props/ApiResponses';
import { dateFormat, parseRecordDate } from '../../helpers/dates';
import { getDateCriterionHint } from '../../helpers/fundCriteria';
import useSetProgress from '../../hooks/useSetProgress';
import TableEmptyValue from '../elements/table-empty-value/TableEmptyValue';
import usePushApiError from '../../hooks/usePushApiError';
import classNames from 'classnames';
import FormGroup from '../elements/forms/elements/FormGroup';
import useTranslate from '../../hooks/useTranslate';
import { ProfileRecordType } from '../../props/models/Sponsor/SponsorIdentity';
import SelectControlOptionsFund from '../elements/select-control/templates/SelectControlOptionsFund';

function canPrefillCriterionValue(criterion: FundCriterion) {
    return criterion.operator === '=' && !criterion.compare_as_completed_years;
}

export default function ModalCreatePrevalidation({
    modal,
    funds,
    fundId,
    className,
    recordTypes,
    onCreated,
}: {
    modal: ModalState;
    funds: Array<Fund>;
    fundId: number;
    className?: string;
    recordTypes: Array<RecordType>;
    onCreated: () => void;
}) {
    const pushApiError = usePushApiError();
    const setProgress = useSetProgress();
    const translate = useTranslate();
    const prevalidationService = usePrevalidationService();

    const [fund, setFund] = useState<Fund>(funds.find(({ id }) => id === fundId) || funds[0]);
    const [showNewRecord, setShowNewRecord] = useState<boolean>(false);
    const [prevalidation, setPrevalidation] = useState<Prevalidation>(null);
    const [verificationRequested, setVerificationRequested] = useState<boolean>(false);
    const [prevalidationPrimaryKey, setPrevalidationPrimaryKey] = useState<PrevalidationRecord>(null);

    const prefilledDates = useRef(new Set<string>());

    const recordTypesByKey = useMemo(() => {
        return recordTypes
            .filter((type) => type.key != 'primary_email')
            .reduce((obj, type) => ({ ...obj, [type.key]: type }), {});
    }, [recordTypes]);

    const eligibleKey = fund.csv_required_keys.find(
        (key) => key.endsWith('_eligible') && recordTypesByKey[key]?.type !== 'date',
    );

    const eligibleKeyValue = fund.criteria.find(
        (item) => item.record_type.key === eligibleKey && canPrefillCriterionValue(item),
    )?.value;

    const [prevalidationRecords, setPrevalidationRecords] = useState(
        [...fund.csv_required_keys].filter((key) => key !== eligibleKey),
    );

    const recordTypesAvailable = useMemo(() => {
        return recordTypes
            .filter((type) => {
                return type.criteria && type.key != 'primary_email' && !prevalidationRecords?.includes(type?.key);
            })
            .filter((record) => record.key !== eligibleKey);
    }, [eligibleKey, prevalidationRecords, recordTypes]);

    const criteriaRuleByKey = useMemo(() => {
        const criteriaRuleByKey = {};

        fund.criteria.forEach((criteria) => {
            const operatorLocale = {
                '<': 'minder dan',
                '<=': 'minder dan of gelijk aan',
                '>': 'meer dan',
                '>=': 'meer dan of gelijk aan',
                '=': 'is',
                '*': 'elke',
            }[criteria.operator];

            criteriaRuleByKey[criteria.record_type.key] =
                getDateCriterionHint(criteria, translate) ?? `${operatorLocale} ${criteria.value}`;
        });

        return criteriaRuleByKey;
    }, [fund.criteria, translate]);

    const normalizePrevalidationDate = useCallback((value?: string) => {
        const parsedDate = parseRecordDate(value);

        return parsedDate ? dateFormat(parsedDate, 'dd-MM-yyyy') : value;
    }, []);

    const form = useFormBuilder(
        Object.fromEntries(
            fund.criteria
                .filter(canPrefillCriterionValue)
                .map((criterion) => [criterion.record_type.key, criterion.value]),
        ),
        (values) => {
            setProgress(0);

            const dateValues = {};

            for (const valueKey in values) {
                if (recordTypesByKey[valueKey]?.type == 'date') {
                    dateValues[valueKey] = normalizePrevalidationDate(values[valueKey]);
                }
            }

            prevalidationService
                .store(
                    fund.organization_id,
                    {
                        ...values,
                        ...dateValues,
                        ...(eligibleKey && eligibleKeyValue ? { [eligibleKey]: eligibleKeyValue } : {}),
                    },
                    fund.id,
                )
                .then((res) => {
                    onCreated?.();
                    setPrevalidation(res.data.data);
                    setVerificationRequested(false);
                    setPrevalidationPrimaryKey(
                        res.data.data.records?.find((record) => record.key == fund.csv_primary_key),
                    );
                })
                .catch((err: ResponseError) => {
                    form.setErrors(err.data.errors);
                    form.setIsLocked(false);
                    pushApiError(err);
                    setVerificationRequested(false);
                })
                .finally(() => setProgress(100));
        },
    );

    const { setValues: formSetValues } = form;

    const formNewRecord = useFormBuilder(
        { record_type_key: recordTypesAvailable.length ? recordTypesAvailable[0].key : null },
        (values) => {
            setPrevalidationRecords([...prevalidationRecords, values.record_type_key]);
            setShowNewRecord(false);
            formNewRecord.reset();
            formNewRecord.setIsLocked(false);
        },
    );

    const removeExtraRecord = useCallback(
        (recordKey: string) => {
            if (prevalidationRecords?.includes(recordKey)) {
                prevalidationRecords.splice(prevalidationRecords.indexOf(recordKey), 1);
                delete form.values[recordKey];
            }
        },
        [form.values, prevalidationRecords],
    );

    useEffect(() => {
        setPrevalidationRecords([...fund.csv_required_keys].filter((key) => key !== eligibleKey));

        const previousPrefilledDates = prefilledDates.current;

        const nextPrefilledDates = new Set<string>(
            fund.criteria
                .filter((criterion) => criterion.record_type.type === 'date' && canPrefillCriterionValue(criterion))
                .map((criterion) => criterion.record_type.key),
        );

        prefilledDates.current = nextPrefilledDates;

        formSetValues((oldValues) => {
            const previousValue = (key: string) => (previousPrefilledDates.has(key) ? undefined : oldValues[key]);

            const values = Object.fromEntries(
                fund.criteria.map((criterion) => {
                    const key = criterion.record_type.key;

                    return [key, canPrefillCriterionValue(criterion) ? criterion.value : previousValue(key)];
                }),
            );

            if (!nextPrefilledDates.has(fund.csv_primary_key)) {
                values[fund.csv_primary_key] = previousValue(fund.csv_primary_key) || undefined;
            }

            return values;
        });
    }, [eligibleKey, fund, formSetValues]);

    return (
        <div
            className={classNames('modal', 'modal-md', 'modal-animated', modal.loading && 'modal-loading', className)}
            data-dusk="modalCreatePrevalidation">
            <div className="modal-backdrop" onClick={modal.close} />

            <form
                className="modal-window"
                onSubmit={(e) => {
                    e.preventDefault();

                    if (verificationRequested) {
                        form.submit();
                    } else {
                        setVerificationRequested(true);
                    }
                }}>
                <a className="mdi mdi-close modal-close" onClick={modal.close} role="button" />

                <div className="modal-header">
                    {verificationRequested ? 'Gegevens controleren' : 'Activatiecode aanmaken'}
                </div>

                <div className="modal-body">
                    {verificationRequested && !prevalidation && (
                        <div className="modal-section" data-dusk="previewValues">
                            <div className="modal-text text-center">
                                Controleer of u de juiste gegevens hebt ingevuld voordat u deze bevestigd.
                            </div>

                            <div className="row">
                                <div className="col col-lg-8 col-lg-offset-2">
                                    <div className="block block-compact-datalist">
                                        {prevalidationRecords?.map((fundRecord, index) => (
                                            <div className="datalist-row" key={index}>
                                                <strong className="datalist-key">
                                                    {recordTypesByKey && recordTypesByKey[fundRecord] && (
                                                        <span>{recordTypesByKey[fundRecord]?.name}</span>
                                                    )}
                                                </strong>
                                                <div className="datalist-value text-primary text-right">
                                                    {form.values[fundRecord] ? (
                                                        form.values[fundRecord]
                                                    ) : (
                                                        <TableEmptyValue />
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {!prevalidation && !verificationRequested && (
                        <div className="modal-section form">
                            <div className="row">
                                <div className="col col-lg-8 col-lg-offset-2 col-lg-12">
                                    <FormGroup
                                        label={'Fonds'}
                                        input={(id) => (
                                            <SelectControl
                                                id={id}
                                                className={classNames('inline-filter-control')}
                                                propKey={'id'}
                                                options={funds}
                                                value={fund.id}
                                                placeholder={translate('vouchers.labels.fund')}
                                                allowSearch={false}
                                                onChange={(id: number) => setFund(funds.find((fund) => fund.id === id))}
                                                optionsComponent={SelectControlOptionsFund}
                                                dusk="prevalidationSelectFund"
                                            />
                                        )}
                                    />
                                    {prevalidationRecords?.map((fundRecord, index) => (
                                        <FormGroup
                                            label={
                                                <Fragment>
                                                    {recordTypesByKey && recordTypesByKey[fundRecord] && (
                                                        <span>{recordTypesByKey[fundRecord]?.name}</span>
                                                    )}

                                                    {criteriaRuleByKey[fundRecord] && (
                                                        <span className="text-muted-dark">
                                                            &nbsp;({criteriaRuleByKey[fundRecord]})
                                                        </span>
                                                    )}
                                                </Fragment>
                                            }
                                            error={form.errors['data.' + fundRecord]}
                                            key={index}
                                            input={(id) => (
                                                <div className="flex-row">
                                                    <div className="flex-col flex-col-padless-right flex-grow">
                                                        {recordTypesByKey &&
                                                            recordTypesByKey[fundRecord] &&
                                                            ['select', 'bool'].includes(
                                                                recordTypesByKey[fundRecord].type,
                                                            ) && (
                                                                <SelectControl
                                                                    id={id}
                                                                    propKey={'value'}
                                                                    placeholder="Waarde"
                                                                    value={form.values[fundRecord]}
                                                                    options={recordTypesByKey[fundRecord].options}
                                                                    onChange={(value: string) => {
                                                                        form.update({ [fundRecord]: value });
                                                                    }}
                                                                    dusk={`selectControl${recordTypesByKey[fundRecord].key}`}
                                                                />
                                                            )}

                                                        {recordTypesByKey &&
                                                            recordTypesByKey[fundRecord] &&
                                                            recordTypesByKey[fundRecord].type == 'date' && (
                                                                <div
                                                                    data-dusk={`controlDate${recordTypesByKey[fundRecord].key}`}>
                                                                    <DatePickerControl
                                                                        id={id}
                                                                        value={parseRecordDate(form.values[fundRecord])}
                                                                        placeholder={recordTypesByKey[fundRecord]?.name}
                                                                        onChange={(date) => {
                                                                            prefilledDates.current.delete(fundRecord);
                                                                            form.update({
                                                                                [fundRecord]: dateFormat(date),
                                                                            });
                                                                        }}
                                                                    />
                                                                </div>
                                                            )}

                                                        {recordTypesByKey &&
                                                            recordTypesByKey[fundRecord] &&
                                                            recordTypesByKey[fundRecord].type == 'number' && (
                                                                <input
                                                                    id={id}
                                                                    type="number"
                                                                    value={form.values[fundRecord] || ''}
                                                                    placeholder={recordTypesByKey[fundRecord]?.name}
                                                                    onChange={(e) => {
                                                                        form.update({ [fundRecord]: e.target.value });
                                                                    }}
                                                                    className="form-control"
                                                                    data-dusk={`controlNumber${recordTypesByKey[fundRecord].key}`}
                                                                />
                                                            )}

                                                        {recordTypesByKey &&
                                                            recordTypesByKey[fundRecord] &&
                                                            !['number', 'select', 'bool', 'date'].includes(
                                                                recordTypesByKey[fundRecord].type,
                                                            ) && (
                                                                <input
                                                                    id={id}
                                                                    type="string"
                                                                    value={form.values[fundRecord] || ''}
                                                                    placeholder={recordTypesByKey[fundRecord]?.name}
                                                                    onChange={(e) => {
                                                                        form.update({ [fundRecord]: e.target.value });
                                                                    }}
                                                                    className="form-control"
                                                                    data-dusk={`controlText${recordTypesByKey[fundRecord].key}`}
                                                                />
                                                            )}
                                                    </div>

                                                    {fund.csv_required_keys.indexOf(fundRecord) == -1 && (
                                                        <div className="flex-col">
                                                            <button
                                                                className="button button-text"
                                                                onClick={() => removeExtraRecord(fundRecord)}>
                                                                <em className="mdi mdi-close" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        />
                                    ))}

                                    {showNewRecord && (
                                        <Fragment>
                                            <label className="form-label">Selecteer persoonsgegevens</label>
                                            <div className="flex-row">
                                                <div className="flex-col flex-grow">
                                                    <SelectControl
                                                        propKey={'key'}
                                                        value={formNewRecord.values.record_type_key}
                                                        options={recordTypesAvailable}
                                                        onChange={(record_type_key: ProfileRecordType) => {
                                                            formNewRecord.update({ record_type_key });
                                                        }}
                                                    />
                                                </div>

                                                <div className="flex-col">
                                                    <button
                                                        type="button"
                                                        className="button button-primary"
                                                        onClick={() => formNewRecord.submit()}>
                                                        Toevoegen
                                                    </button>
                                                </div>
                                            </div>
                                        </Fragment>
                                    )}

                                    {!showNewRecord && recordTypesAvailable.length > 0 && (
                                        <div className="form-actions text-center">
                                            <button
                                                className="button button-primary"
                                                type="button"
                                                onClick={() => setShowNewRecord(true)}>
                                                <em className="mdi mdi-plus icon-start" />
                                                Persoonsgegevens toevoegen
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {prevalidation && (
                        <div className="modal-section" data-dusk="prevalidationOverview">
                            {prevalidationPrimaryKey && (
                                <Fragment>
                                    <div className="modal-heading text-center">
                                        {prevalidationPrimaryKey.name || prevalidationPrimaryKey.key}:
                                        <div className="text-primary">{prevalidationPrimaryKey.value}</div>
                                    </div>

                                    <div className="modal-heading text-center">
                                        Activatiecode:
                                        <div className="text-primary">{prevalidation.uid}</div>
                                    </div>
                                </Fragment>
                            )}
                        </div>
                    )}
                </div>

                {!verificationRequested && (
                    <div className="modal-footer text-center">
                        <button
                            type="button"
                            className="button button-default"
                            onClick={modal.close}
                            id="close"
                            data-dusk="closeBtn">
                            Sluiten
                        </button>

                        {!prevalidation && (
                            <button type="submit" className="button button-primary" data-dusk="submitBtn">
                                Bevestigen
                            </button>
                        )}
                    </div>
                )}

                {verificationRequested && (
                    <div className="modal-footer text-center">
                        <button
                            type="button"
                            className="button button-default"
                            onClick={() => setVerificationRequested(false)}>
                            Sluiten
                        </button>

                        {!prevalidation && (
                            <button type="submit" className="button button-primary" data-dusk="submitBtn">
                                Bevestigen
                            </button>
                        )}
                    </div>
                )}
            </form>
        </div>
    );
}
