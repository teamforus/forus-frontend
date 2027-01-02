import React, { Fragment, SubmitEvent, useMemo, useState } from 'react';
import Fund from '../../../../../props/models/Fund';
import useTranslate from '../../../../../../dashboard/hooks/useTranslate';
import { LocalCriterion, Prefills } from '../../FundRequest';
import RecordType from '../../../../../../dashboard/props/models/RecordType';
import { ResponseError, ResponseErrorData } from '../../../../../../dashboard/props/ApiResponses';
import { useFundRequestService } from '../../../../../services/FundRequestService';
import getCriterionErrors from '../../helpers/getCriterionErrors';
import useSetProgress from '../../../../../../dashboard/hooks/useSetProgress';
import SignUpFooter from '../../../../elements/sign-up/SignUpFooter';
import FundRequestStepCriterion from './FundRequestStepCriterion';
import FundCriteriaGroup from '../../../../../../dashboard/props/models/FundCriteriaGroup';
import FormError from '../../../../../../dashboard/components/elements/forms/errors/FormError';
import Markdown from '../../../../elements/markdown/Markdown';
import FundRequestCriteriaPartner from './criteria/FundRequestCriteriaPartner';
import FundRequestCriteriaChildren from './criteria/FundRequestCriteriaChildren';

export default function FundRequestStepCriteria({
    fund,
    step,
    steps,
    title,
    onPrevStep,
    onNextStep,
    progress,
    bsnWarning,
    criteria,
    recordTypesByKey,
    submitInProgress,
    setSubmitInProgress,
    uploaderTemplate,
    formDataBuild,
    setCriterion,
    setStepErrors,
    groups,
    prefills,
}: {
    fund: Fund;
    step: number;
    steps: Array<string>;
    title: string;
    onPrevStep: () => void;
    onNextStep: () => void;
    progress: React.ReactElement;
    bsnWarning: React.ReactElement;
    criteria: Array<LocalCriterion>;
    recordTypesByKey: { [_key: string]: RecordType };
    submitInProgress: boolean;
    uploaderTemplate: 'default' | 'inline';
    setSubmitInProgress: React.Dispatch<React.SetStateAction<boolean>>;
    formDataBuild: (criteria: Array<LocalCriterion>) => object;
    setCriterion: (index: number, update: Partial<LocalCriterion>) => void;
    setStepErrors: (errors: Record<number, ResponseErrorData>) => void;
    groups: Array<FundCriteriaGroup & { criteria: Array<LocalCriterion> }>;
    prefills: Prefills;
}) {
    const translate = useTranslate();
    const setProgress = useSetProgress();

    const fundRequestService = useFundRequestService();

    const [errors, setErrors] = useState<ResponseErrorData>({});

    const hasPrefills = useMemo(() => {
        return (
            criteria.filter((criterion) => criterion.fill_type === 'prefill').length > 0 ||
            groups
                .map((group) => group.criteria.filter((criterion) => criterion.fill_type === 'prefill').length > 0)
                .filter((group) => group).length > 0
        );
    }, [criteria, groups]);

    const validateStepCriteria = (event: SubmitEvent) => {
        event.preventDefault();

        if (submitInProgress) {
            return;
        }

        const items = [...criteria, ...groups.flatMap((group) => group.criteria)];

        setSubmitInProgress(true);
        setProgress(0);

        fundRequestService
            .storeValidate(fund.id, formDataBuild(items))
            .then((): ResponseErrorData => ({}))
            .catch((err: ResponseError) => err.data?.errors || { records: [err.data?.message] })
            .then((errors) => {
                const byId = getCriterionErrors(items, errors);
                const hasErrors = Object.keys(errors).some(
                    (key) =>
                        key === 'criteria' ||
                        key === 'records' ||
                        key.startsWith('records.') ||
                        key.startsWith('criteria_groups.'),
                );

                items.forEach(({ id }) => {
                    byId[id] ??= {};
                });

                setStepErrors(byId);
                setErrors(hasErrors ? errors : {});

                if (!hasErrors) {
                    return onNextStep();
                }
            })
            .catch(() => setErrors({}))
            .finally(() => {
                setSubmitInProgress(false);
                setProgress(100);
            });
    };

    return (
        <Fragment>
            {progress}

            <form className="sign_up-pane" onSubmit={validateStepCriteria}>
                <h2 className="sign_up-pane-header">{title}</h2>

                <div className="sign_up-pane-body sign_up-pane-content">
                    <FormError error={errors['criteria'] || errors['records']} />

                    {hasPrefills && (
                        <Fragment>
                            <div className="sign_up-pane-heading sign_up-pane-heading-lg">
                                {translate('fund_request.prefills.title')}
                            </div>

                            {fund.help_enabled && (
                                <div className="sign_up-pane-text">{translate('fund_request.prefills.subtitle')}</div>
                            )}
                        </Fragment>
                    )}

                    {groups.map((group) => (
                        <Fragment key={group.id}>
                            <div className="preview-item-info preview-item-info-vertical">
                                <div className="preview-item-subtitle">{group.title}</div>
                                {group.description_html && (
                                    <Markdown content={group.description_html} className="preview-item-description" />
                                )}

                                {group.required && (
                                    <div className="form">
                                        <div className="form-label">
                                            <div className={'form-label-info form-label-info-required'}>
                                                {translate('form.required')}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <FormError
                                error={errors['criteria_groups.' + group.id] || group.criteria[0]?.errors?.group}
                            />

                            {group.criteria.filter((criterion) => criterion.fill_type === 'prefill').length > 0 && (
                                <div className="preview-item-panel">
                                    <div className="preview-item-values">
                                        {group.criteria
                                            .filter((criterion) => criterion.fill_type === 'prefill')
                                            .map((criterion) => (
                                                <div className="preview-item-values-item" key={criterion.id}>
                                                    <div className="preview-item-values-item-label">
                                                        {criterion.title || criterion.title_default}
                                                    </div>
                                                    <div className="preview-item-values-item-value">
                                                        {criterion.input_value || '-'}
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}

                            {group.criteria
                                .filter((criterion) => criterion.fill_type === 'manual')
                                .map((criterion) => (
                                    <FundRequestStepCriterion
                                        key={criterion.id}
                                        fund={fund}
                                        criterion={criterion}
                                        setCriterion={setCriterion}
                                        recordTypesByKey={recordTypesByKey}
                                        uploaderTemplate={uploaderTemplate}
                                        isGroup={true}
                                    />
                                ))}
                        </Fragment>
                    ))}

                    {criteria.length > 0 && (
                        <Fragment>
                            {criteria.filter((criterion) => criterion.fill_type === 'prefill').length > 0 && (
                                <Fragment>
                                    {criteria
                                        .filter((criterion) => criterion.fill_type === 'prefill')
                                        .filter((criterion) => criterion.record_type_key === 'partner_same_address_nth')
                                        .length > 0 &&
                                        prefills.partner.length > 0 && (
                                            <FundRequestCriteriaPartner
                                                recordTypesByKey={recordTypesByKey}
                                                prefills={prefills}
                                            />
                                        )}

                                    {criteria
                                        .filter((criterion) => criterion.fill_type === 'prefill')
                                        .filter(
                                            (criterion) => criterion.record_type_key === 'children_same_address_nth',
                                        ).length > 0 &&
                                        prefills.children.length > 0 && (
                                            <FundRequestCriteriaChildren
                                                recordTypesByKey={recordTypesByKey}
                                                prefills={prefills}
                                            />
                                        )}

                                    {criteria
                                        .filter((criterion) => criterion.fill_type === 'prefill')
                                        .filter(
                                            (criterion) =>
                                                !['children_same_address_nth', 'partner_same_address_nth'].includes(
                                                    criterion.record_type_key,
                                                ),
                                        ).length > 0 && (
                                        <div className="preview-item-panel">
                                            <div className="preview-item-values">
                                                {criteria
                                                    .filter((criterion) => criterion.fill_type === 'prefill')
                                                    .filter(
                                                        (criterion) =>
                                                            ![
                                                                'children_same_address_nth',
                                                                'partner_same_address_nth',
                                                            ].includes(criterion.record_type_key),
                                                    )
                                                    .map((criterion) => (
                                                        <div className="preview-item-values-item" key={criterion.id}>
                                                            <div className="preview-item-values-item-label">
                                                                {criterion.title || criterion.title_default}
                                                            </div>
                                                            <div className="preview-item-values-item-value">
                                                                {criterion.input_value || '-'}
                                                            </div>
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>
                                    )}
                                </Fragment>
                            )}

                            {criteria
                                .filter((criterion) => criterion.fill_type === 'manual')
                                .map((criterion) => (
                                    <FundRequestStepCriterion
                                        key={criterion.id}
                                        fund={fund}
                                        criterion={criterion}
                                        setCriterion={setCriterion}
                                        recordTypesByKey={recordTypesByKey}
                                        uploaderTemplate={uploaderTemplate}
                                    />
                                ))}
                        </Fragment>
                    )}
                </div>

                <SignUpFooter
                    startActions={
                        <button
                            type={'button'}
                            role="button"
                            className="button button-text button-text-padless"
                            onClick={onPrevStep}
                            data-dusk="prevStepButton"
                            tabIndex={0}>
                            <em className="mdi mdi-chevron-left icon-left" />
                            {translate('fund_request.sign_up.pane.footer.prev')}
                        </button>
                    }
                    endActions={
                        steps[step + 1] !== 'done' ? (
                            <button
                                className="button button-text button-text-padless"
                                type="submit"
                                role="button"
                                data-dusk="nextStepButton"
                                tabIndex={0}>
                                {translate('fund_request.sign_up.pane.footer.next')}
                                <em className="mdi mdi-chevron-right icon-right" />
                            </button>
                        ) : (
                            <button
                                className="button button-primary"
                                type="submit"
                                role="button"
                                data-dusk="submitButton"
                                tabIndex={0}>
                                {translate('fund_request.buttons.send')}
                            </button>
                        )
                    }
                />
                {bsnWarning}
            </form>
        </Fragment>
    );
}
