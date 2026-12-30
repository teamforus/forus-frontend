import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Organization, { Permission } from '../../../props/models/Organization';
import RecordType from '../../../props/models/RecordType';
import { hasPermission } from '../../../helpers/utils';
import SelectControl from '../select-control/SelectControl';
import { ResponseError } from '../../../props/ApiResponses';
import FundCriterion from '../../../props/models/FundCriterion';
import Fund from '../../../props/models/Fund';
import useOpenModal from '../../../hooks/useOpenModal';
import ModalFundCriteriaDescriptionEdit from '../../modals/ModalFundCriteriaDescriptionEdit';
import { useFundService } from '../../../services/FundService';
import DatePickerControl from '../forms/controls/DatePickerControl';
import CheckboxControl from '../forms/controls/CheckboxControl';
import { uniqueId } from 'lodash';
import useTranslate from '../../../hooks/useTranslate';
import { currencyFormat } from '../../../helpers/string';
import { dateFormat, parseRecordDate } from '../../../helpers/dates';
import classNames from 'classnames';
import FormGroup from '../forms/elements/FormGroup';
import FormPane from '../forms/elements/FormPane';
import FormPaneContainer from '../forms/elements/FormPaneContainer';
import FormError from '../forms/errors/FormError';

type Operators = '<' | '<=' | '>' | '>=' | '!=' | '=' | '*';

export default function FundCriteriaEditorItem({
    fund,
    organization,
    criterion,
    isEditable,
    recordTypes,
    onDeleteCriteria,
    saveCriterionRef = null,
    isNew = false,
    isEditing = false,
    setIsEditing,
}: {
    fund: Fund;
    organization: Organization;
    criterion: FundCriterion;
    isEditable: boolean;
    recordTypes: Array<Partial<RecordType>>;
    onDeleteCriteria: (criterion: Partial<FundCriterion>) => void;
    saveCriterionRef?: React.RefObject<() => Promise<FundCriterion | null>>;
    isNew: boolean;
    isEditing: boolean;
    setIsEditing: (editing: boolean) => void;
}) {
    const translate = useTranslate();
    const openModal = useOpenModal();

    const fundService = useFundService();

    const [values, setValues] = useState<object>(null);
    const [errors, setErrors] = useState(null);
    const [blockId] = useState<string>(uniqueId('criteria_editor_item_'));
    const [operators, setOperators] = useState<{ [key: string]: Operators }>(null);
    const [validations, setValidations] = useState<object>(null);

    const [compareAsCompletedYears, setCompareAsCompletedYears] = useState(
        criterion.compare_as_completed_years ?? false,
    );

    const [recordType, setRecordType] = useState<Partial<RecordType>>(
        recordTypes?.find((type) => type.key == criterion?.record_type?.key) || recordTypes[0],
    );

    const [title, setTitle] = useState(criterion.title);
    const [criterionTexts, setCriterionTexts] = useState<{
        title: string;
        description: string;
        description_html: string;
        extra_description: string;
        extra_description_html: string;
    }>(null);

    const [showAttachments, setShowAttachments] = useState(criterion.show_attachment);
    const [label, setLabel] = useState(criterion.label || '');
    const [optional, setOptional] = useState(criterion.optional);

    const disabled = useMemo<boolean>(() => {
        return !isEditable || !hasPermission(organization, Permission.MANAGE_FUNDS);
    }, [isEditable, organization]);

    const hasBooleanLabel = useMemo(() => {
        return recordType?.type === 'bool' || (recordType?.type === 'string' && operators?.[recordType?.key] === '=');
    }, [operators, recordType?.key, recordType?.type]);

    const validateCriteria = useCallback(
        (data: object) => {
            return fundService.criterionValidate(organization.id, fund?.id, [{ ...data }]);
        },
        [fund?.id, organization?.id, fundService],
    );

    const saveCriterion = useCallback(() => {
        const data: FundCriterion = {
            ...criterion,
            operator: operators?.[recordType.key],
            compare_as_completed_years: compareAsCompletedYears,
            value: recordType.type === 'date' && operators?.[recordType.key] === '*' ? null : values?.[recordType.key],
            min: validations?.[recordType.key]?.min,
            max: validations?.[recordType.key]?.max,
            label,
            optional,
            show_attachment: showAttachments,
            record_type_key: recordType?.key,
            record_type: recordType as RecordType,
            ...criterionTexts,
        };

        return validateCriteria(data)
            .then(() => {
                setErrors(null);
                return data;
            })
            .catch((err: ResponseError) => {
                setErrors(err.data.errors);
                return null;
            });
    }, [
        criterion,
        compareAsCompletedYears,
        operators,
        recordType,
        values,
        validations,
        label,
        optional,
        showAttachments,
        criterionTexts,
        validateCriteria,
    ]);

    const defaultTitle = useMemo(() => {
        const currencyTypes = ['net_worth', 'base_salary', 'income_level'];
        const operator = operators?.[recordType.key] || '';
        const value = values?.[recordType.key];
        const hasValue = operator !== '*' && (Boolean(value) || value === 0);

        const operatorKeys =
            recordType.operators?.reduce((obj, operator) => {
                return { ...obj, [operator.key]: operator.name };
            }, {}) || null;

        const valueFormat = currencyTypes.includes(recordType.key) ? currencyFormat(parseFloat(value || 0)) : value;

        const title = isNew
            ? ['Nieuwe voorwaarde']
            : [
                  recordType?.name,
                  compareAsCompletedYears ? translate('components.fund_criteria_editor_item.completed_years') : null,
                  hasValue ? operatorKeys[operator] : null,
                  hasValue ? String(valueFormat) : null,
                  optional ? ' (optioneel)' : null,
              ];

        return title.filter((item) => item).join(' ');
    }, [operators, recordType, values, isNew, optional, compareAsCompletedYears, translate]);

    const editDescription = useCallback(
        (criterion: FundCriterion) => {
            openModal((modal) => (
                <ModalFundCriteriaDescriptionEdit
                    modal={modal}
                    criterion={criterion}
                    criterionTexts={criterionTexts}
                    validateCriteria={validateCriteria}
                    onSubmit={(res) => {
                        setCriterionTexts(res);
                        setTitle(res.title);
                    }}
                />
            ));
        },
        [openModal, criterionTexts, validateCriteria],
    );

    const removeCriterion = useCallback(
        (criterion: FundCriterion) => {
            onDeleteCriteria?.(criterion);
        },
        [onDeleteCriteria],
    );

    const setBound = (bound: 'min' | 'max', value: string | number | null) => {
        setValidations((current) => ({
            ...current,
            [recordType.key]: { ...current[recordType.key], [bound]: value },
        }));
    };

    const cancelCriterion = useCallback(() => {
        setErrors(null);

        if (isNew) {
            removeCriterion(criterion);
        } else {
            setIsEditing(false);
        }
    }, [criterion, isNew, removeCriterion, setIsEditing]);

    const preparedData = useMemo(() => {
        const data = recordTypes.reduce(
            (list, { key, options, operators }) => ({
                values: { ...list.values, [key]: options?.length > 0 ? options[0]?.value : null },
                operators: { ...list.operators, [key]: operators?.length > 0 ? operators[0]?.key : null },
                validations: { ...list.validations, [key]: {} },
            }),
            { values: {}, operators: {}, validations: {} },
        );

        data.values[criterion?.record_type_key] = criterion?.value;
        data.operators[criterion?.record_type_key] = criterion?.operator;

        data.validations[criterion?.record_type_key] =
            criterion?.record_type?.type !== 'date'
                ? {
                      min: criterion?.min ? parseInt(criterion?.min) : null,
                      max: criterion?.max ? parseInt(criterion?.max) : null,
                  }
                : {
                      min: criterion?.min,
                      max: criterion?.max,
                  };

        return data;
    }, [criterion, recordTypes]);

    useEffect(() => {
        setValues(preparedData.values);
        setOperators(preparedData.operators);
        setValidations(preparedData.validations);
        setCompareAsCompletedYears(criterion.compare_as_completed_years ?? false);
        setRecordType(recordTypes.find((type) => type.key === criterion.record_type_key) || recordTypes[0]);
    }, [criterion, preparedData, recordTypes, isEditing]);

    useEffect(() => {
        setCriterionTexts({
            title: criterion?.title,
            description: criterion?.description,
            description_html: criterion?.description_html,
            extra_description: criterion?.extra_description,
            extra_description_html: criterion?.extra_description_html,
        });

        setTitle(criterion?.title);
        setOptional(criterion?.optional);
        setShowAttachments(criterion?.show_attachment);
    }, [
        criterion?.title,
        criterion?.description,
        criterion?.extra_description,
        criterion?.optional,
        criterion?.show_attachment,
        criterion?.description_html,
        criterion?.extra_description_html,
    ]);

    useEffect(() => {
        if (saveCriterionRef) {
            saveCriterionRef.current = saveCriterion;
        }
    }, [saveCriterion, saveCriterionRef]);

    return (
        <div className="criterion-item">
            <div className="criterion-head">
                <div className={classNames('criterion-title', !isEditing && 'criterion-title-large')}>
                    {title || defaultTitle}
                </div>

                <div className="criterion-actions">
                    {isEditing && (
                        <button
                            type="button"
                            className="button button-default"
                            onClick={() => editDescription(criterion)}>
                            <em className="mdi mdi-text-box-edit icon-start" />
                            Tekst bewerken
                        </button>
                    )}

                    {!isEditing && (
                        <div className="button button-default" onClick={() => setIsEditing(true)}>
                            <em className="mdi mdi-pencil icon-start" />
                            {translate('components.fund_criteria_editor_item.buttons.edit')}
                        </div>
                    )}

                    {isEditing && (
                        <div className="button button-default" onClick={cancelCriterion}>
                            <em className="mdi mdi-close icon-start" />
                            {translate('components.fund_criteria_editor_item.buttons.cancel')}
                        </div>
                    )}

                    {isEditable && (
                        <button
                            className="button button-danger"
                            onClick={() => removeCriterion(criterion)}
                            disabled={disabled || isEditing}>
                            <em className="mdi mdi-delete-outline icon-start" />
                            {translate('components.fund_criteria_editor_item.buttons.delete')}
                        </button>
                    )}
                </div>
            </div>

            {isEditing && (
                <FormPaneContainer className="criterion-body">
                    <FormPane title={translate('components.fund_criteria_editor_item.criterion')}>
                        <div className="form-group">
                            <div className="row">
                                <div className="col col-xs-12 col-sm-4">
                                    <label className="form-label">Persoonsgegeven</label>
                                    <SelectControl
                                        className={classNames(disabled && 'disabled')}
                                        placeholder="Persoonsgegeven"
                                        disabled={disabled}
                                        value={recordType}
                                        allowSearch={true}
                                        onChange={(type: Partial<RecordType>) => {
                                            if (type.key !== recordType.key) {
                                                setRecordType(type);
                                                setCompareAsCompletedYears(false);
                                                setValues({ ...values, [type.key]: type.options?.[0]?.value ?? null });
                                                setValidations({
                                                    ...validations,
                                                    [type.key]: { min: null, max: null },
                                                });
                                                setErrors(null);
                                            }
                                        }}
                                        options={recordTypes}
                                    />
                                    <FormError error={errors?.['criteria.0.record_type_key']} />
                                </div>

                                {recordType?.operators?.length > 0 && operators && (
                                    <div className="col col-xs-12 col-sm-4">
                                        <label className="form-label">Verhouding</label>
                                        <SelectControl
                                            className={classNames(disabled && 'disabled')}
                                            placeholder="Verhouding"
                                            disabled={disabled}
                                            allowSearch={false}
                                            propKey={'key'}
                                            value={operators[recordType.key]}
                                            options={recordType?.operators}
                                            onChange={(operator: Operators) => {
                                                setOperators({ ...operators, [recordType.key]: operator });
                                            }}
                                        />
                                        <FormError error={errors?.['criteria.0.operator']} />
                                    </div>
                                )}

                                <div className="col col-xs-12 col-sm-4">
                                    {recordType?.operators?.length > 0 &&
                                        operators &&
                                        operators[recordType.key] !== '*' && (
                                            <div className="form-group">
                                                <label className="form-label">Waarde</label>
                                                {!['select', 'select_number', 'bool', 'date'].includes(
                                                    recordType.type,
                                                ) &&
                                                    operators[recordType.key] != '*' && (
                                                        <input
                                                            className={classNames(
                                                                'form-control',
                                                                disabled && 'disabled',
                                                            )}
                                                            type="text"
                                                            placeholder="Waarde"
                                                            defaultValue={values[recordType.key]}
                                                            disabled={disabled}
                                                            onChange={(e) => {
                                                                values[recordType.key] = e.target.value;
                                                                setValues({ ...values });
                                                            }}
                                                        />
                                                    )}

                                                {['select', 'select_number', 'bool'].includes(recordType.type) &&
                                                    operators[recordType.key] != '*' && (
                                                        <SelectControl
                                                            className={classNames(disabled && 'disabled')}
                                                            placeholder="Verhouding"
                                                            allowSearch={false}
                                                            propKey={'value'}
                                                            value={values[recordType.key]}
                                                            options={recordType.options}
                                                            disabled={disabled}
                                                            onChange={(value: string) => {
                                                                values[recordType.key] = value;
                                                                setValues({ ...values });
                                                            }}
                                                        />
                                                    )}

                                                {recordType.type === 'date' && compareAsCompletedYears && (
                                                    <input
                                                        className="form-control"
                                                        type="number"
                                                        min={0}
                                                        step={1}
                                                        placeholder={translate(
                                                            'components.fund_criteria_editor_item.completed_years',
                                                        )}
                                                        disabled={disabled}
                                                        value={values[recordType.key] ?? ''}
                                                        onChange={(e) =>
                                                            setValues({ ...values, [recordType.key]: e.target.value })
                                                        }
                                                    />
                                                )}

                                                {recordType.type === 'date' && !compareAsCompletedYears && (
                                                    <DatePickerControl
                                                        value={parseRecordDate(values[recordType.key])}
                                                        placeholder={'Kies een datum'}
                                                        disabled={disabled}
                                                        onChange={(value: Date) => {
                                                            setValues({
                                                                ...values,
                                                                [recordType.key]: dateFormat(value, 'dd-MM-yyyy'),
                                                            });
                                                        }}
                                                    />
                                                )}

                                                {operators[recordType.key] == '*' && (
                                                    <input
                                                        className="form-control disabled"
                                                        type="text"
                                                        placeholder="Waarde"
                                                        disabled={true}
                                                    />
                                                )}
                                                <FormError error={errors?.['criteria.0.value']} />
                                            </div>
                                        )}

                                    {recordType.type === 'date' && (
                                        <FormGroup
                                            label={translate('components.fund_criteria_editor_item.compare_date_as')}
                                            error={errors?.['criteria.0.compare_as_completed_years']}
                                            input={(id) => (
                                                <SelectControl
                                                    id={id}
                                                    disabled={disabled}
                                                    allowSearch={false}
                                                    propKey="key"
                                                    value={compareAsCompletedYears ? 'completed_years' : 'date'}
                                                    options={[
                                                        {
                                                            key: 'date',
                                                            name: translate(
                                                                'components.fund_criteria_editor_item.calendar_date',
                                                            ),
                                                        },
                                                        {
                                                            key: 'completed_years',
                                                            name: translate(
                                                                'components.fund_criteria_editor_item.completed_years',
                                                            ),
                                                        },
                                                    ]}
                                                    onChange={(mode: string) => {
                                                        if (compareAsCompletedYears !== (mode === 'completed_years')) {
                                                            setCompareAsCompletedYears(mode === 'completed_years');
                                                            setValues({ ...values, [recordType.key]: null });
                                                            setValidations({
                                                                ...validations,
                                                                [recordType.key]: { min: null, max: null },
                                                            });
                                                            setErrors(null);
                                                        }
                                                    }}
                                                />
                                            )}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>

                        {hasBooleanLabel && (
                            <FormGroup
                                label={'Voeg een aangepaste "Ik verklaar"-tekst toe'}
                                error={errors?.['criteria.0.label']}
                                input={(id) => (
                                    <input
                                        type={'text'}
                                        id={id}
                                        className="form-control"
                                        value={label}
                                        disabled={disabled}
                                        onChange={(e) => setLabel(e?.target?.value)}
                                        placeholder={'Ik verklaar aan de bovenstaande voorwaarden te voldoen'}
                                    />
                                )}
                            />
                        )}
                    </FormPane>

                    {recordType?.key && (
                        <FormPane title={translate('components.fund_criteria_editor_item.settings')}>
                            <CheckboxControl
                                narrow={true}
                                id={`${blockId}_attachments`}
                                title={translate('components.fund_criteria_editor_item.allow_attachments')}
                                checked={showAttachments}
                                disabled={disabled}
                                onChange={() => setShowAttachments(!showAttachments)}
                            />

                            <CheckboxControl
                                narrow={true}
                                id={`${blockId}_optional`}
                                checked={optional}
                                disabled={disabled}
                                title={translate('components.fund_criteria_editor_item.optional')}
                                onChange={() => setOptional(!optional)}
                            />
                        </FormPane>
                    )}

                    {recordType?.validations?.length > 0 && (
                        <FormPane title={translate('components.fund_criteria_editor_item.validation_rules')}>
                            <div className="row">
                                <div className="col col-xs-12 col col-sm-6">
                                    {recordType.validations.includes('min') && validations && (
                                        <div className="form-group">
                                            <label className="form-label">Min</label>

                                            {(recordType.type == 'number' ||
                                                recordType.type == 'string' ||
                                                compareAsCompletedYears) && (
                                                <input
                                                    className={classNames('form-control', disabled && 'disabled')}
                                                    type="number"
                                                    placeholder="Min"
                                                    value={validations[recordType.key]?.min ?? ''}
                                                    min={compareAsCompletedYears ? 0 : undefined}
                                                    disabled={disabled}
                                                    onChange={(e) => {
                                                        const value = e.target.value;

                                                        setBound(
                                                            'min',
                                                            compareAsCompletedYears || !value ? value : parseInt(value),
                                                        );
                                                    }}
                                                />
                                            )}

                                            {recordType.type == 'date' && !compareAsCompletedYears && (
                                                <DatePickerControl
                                                    value={parseRecordDate(validations[recordType.key].min)}
                                                    disabled={disabled}
                                                    onChange={(date) => setBound('min', dateFormat(date, 'dd-MM-yyyy'))}
                                                />
                                            )}

                                            <FormError error={errors?.['criteria.0.min']} />
                                        </div>
                                    )}
                                </div>

                                <div className="col col-xs-12 col col-sm-6">
                                    {recordType.validations.includes('max') && validations && (
                                        <div className="form-group">
                                            <label className="form-label">Max</label>

                                            {(recordType.type == 'number' ||
                                                recordType.type == 'string' ||
                                                compareAsCompletedYears) && (
                                                <input
                                                    className={classNames('form-control', disabled && 'disabled')}
                                                    type="number"
                                                    placeholder="Max"
                                                    value={validations[recordType.key]?.max ?? ''}
                                                    min={compareAsCompletedYears ? 0 : undefined}
                                                    disabled={disabled}
                                                    onChange={(e) => {
                                                        const value = e.target.value;

                                                        setBound(
                                                            'max',
                                                            compareAsCompletedYears || !value ? value : parseInt(value),
                                                        );
                                                    }}
                                                />
                                            )}

                                            {recordType.type == 'date' && !compareAsCompletedYears && (
                                                <DatePickerControl
                                                    value={parseRecordDate(validations[recordType.key].max)}
                                                    disabled={disabled}
                                                    onChange={(date) => setBound('max', dateFormat(date, 'dd-MM-yyyy'))}
                                                />
                                            )}

                                            <FormError error={errors?.['criteria.0.max']} />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="row">
                                {recordType.validations.includes('email') && (
                                    <div className="col col-xs-12 form-group">
                                        <CheckboxControl
                                            checked={true}
                                            title={`Should be in valid email format. ex: email@example.com`}
                                            disabled={true}
                                            onChange={() => null}
                                        />
                                    </div>
                                )}

                                {recordType.validations.includes('date') && (
                                    <div className="col col-xs-12 form-group">
                                        <CheckboxControl
                                            checked={true}
                                            title={`Should be in valid date format. ex: dd-MM-jjjj`}
                                            disabled={true}
                                            onChange={() => null}
                                        />
                                    </div>
                                )}

                                {recordType.validations.includes('iban') && (
                                    <div className="col col-xs-12 form-group">
                                        <CheckboxControl
                                            checked={true}
                                            title={`Should be in valid IBAN format`}
                                            disabled={true}
                                            onChange={() => null}
                                        />
                                    </div>
                                )}
                            </div>
                        </FormPane>
                    )}
                </FormPaneContainer>
            )}
        </div>
    );
}
