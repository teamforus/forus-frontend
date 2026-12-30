import React, { createRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Fund from '../../../props/models/Fund';
import Organization, { Permission } from '../../../props/models/Organization';
import RecordType from '../../../props/models/RecordType';
import { hasPermission } from '../../../helpers/utils';
import FundCriteriaEditorItem from './FundCriteriaEditorItem';
import FundCriterion from '../../../props/models/FundCriterion';
import useTranslate from '../../../hooks/useTranslate';
import { uniqueId } from 'lodash';
import classNames from 'classnames';

export type CriteriaEditorItem = {
    uid?: string;
    isNew?: boolean;
    isEditing?: boolean;
    saveRef?: React.RefObject<() => Promise<FundCriterion | null>>;
    item: FundCriterion;
};

export default function FundCriteriaEditor({
    fund,
    organization,
    criteria,
    recordTypes,
    onSaveCriteria,
    className,
}: {
    fund: Fund;
    organization: Organization;
    criteria: Array<FundCriterion>;
    recordTypes: Array<RecordType>;
    onSaveCriteria: (criteria: Array<FundCriterion>) => Promise<void>;
    className?: string;
}) {
    const translate = useTranslate();

    const elementRef = useRef<HTMLDivElement>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [criteriaList, setCriteriaList] = useState<Array<CriteriaEditorItem>>(null);

    const recordTypesList = useMemo(() => {
        return [{ key: null, name: 'Select' }, ...recordTypes];
    }, [recordTypes]);

    const modified =
        criteriaList && (criteriaList.length !== criteria.length || criteriaList.some((item) => item.isEditing));

    const addCriteria = useCallback(() => {
        setCriteriaList((criteriaList) => [
            ...criteriaList,
            {
                uid: uniqueId(),
                isNew: true,
                isEditing: true,
                saveRef: createRef<() => Promise<FundCriterion | null>>(),
                item: {
                    show_attachment: false,
                    record_type_key: null,
                    operator: null,
                    value: null,
                    optional: false,
                },
            },
        ]);
    }, []);

    const saveCriteria = useCallback(() => {
        if (isSaving) {
            return;
        }

        setIsSaving(true);

        return Promise.all(criteriaList.map((item) => item.saveRef.current()))
            .then((result) => {
                if (!result.includes(null)) {
                    return onSaveCriteria(result);
                }

                setCriteriaList((list) =>
                    list.map((item, index) => (result[index] === null ? { ...item, isEditing: true } : item)),
                );

                setTimeout(() => {
                    elementRef?.current?.querySelector('.form-error')?.scrollIntoView();
                }, 250);
            })
            .finally(() => setIsSaving(false));
    }, [criteriaList, isSaving, onSaveCriteria]);

    const onDelete = useCallback((index: number) => {
        setCriteriaList((list) => list.filter((_, itemIndex) => itemIndex !== index));
    }, []);

    useEffect(() => {
        setCriteriaList((criteriaList) => {
            return criteria.map((criterion) => {
                const preValue = criteriaList?.find((item) => item.item == criterion);

                return preValue
                    ? { ...preValue }
                    : { uid: uniqueId(), item: criterion, saveRef: createRef<() => Promise<FundCriterion | null>>() };
            });
        });
    }, [criteria]);

    return (
        <div
            className={classNames('block block-criteria-editor', 'form', className)}
            ref={elementRef}
            inert={isSaving}
            aria-busy={isSaving}>
            <div className={'criterion-list'}>
                {criteriaList?.map((item, index) => (
                    <FundCriteriaEditorItem
                        key={item.uid}
                        fund={fund}
                        recordTypes={recordTypesList}
                        isEditable={fund.criteria_editable}
                        organization={organization}
                        criterion={item.item}
                        isNew={item.isNew}
                        isEditing={item.isEditing}
                        setIsEditing={(isEditing: boolean) => {
                            setCriteriaList((list) => {
                                list[index].isEditing = isEditing;
                                return [...list];
                            });
                        }}
                        onDeleteCriteria={() => onDelete(index)}
                        saveCriterionRef={item.saveRef}
                    />
                ))}
            </div>

            {hasPermission(organization, Permission.MANAGE_FUNDS) && (fund.criteria_editable || modified) && (
                <div className={'criteria-editor-actions'}>
                    {fund.criteria_editable && (
                        <div className="button button-primary" onClick={addCriteria}>
                            <em className="mdi mdi-plus-circle icon-start" />
                            {translate('components.fund_criteria_editor.buttons.add_criteria')}
                        </div>
                    )}

                    <div className="flex-grow" />

                    {modified && (
                        <div className="button button-primary" onClick={saveCriteria}>
                            <em className="mdi mdi-content-save icon-start" />
                            {translate('components.fund_criteria_editor.buttons.save')}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
