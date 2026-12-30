import React from 'react';
import FundFormulaCondition from '../../../../webshop/props/models/FundFormulaCondition';
import useTranslate from '../../../hooks/useTranslate';

export default function FormulaConditions({ conditions }: { conditions?: FundFormulaCondition[] | null }) {
    const translate = useTranslate();

    return conditions?.map((condition, index) => (
        <div key={index}>
            {condition.record_type_name}
            {condition.compare_as_completed_years &&
                ` (${translate('components.fund_criteria_editor_item.completed_years')})`}{' '}
            <span className="text-muted">{condition.operator}</span> {condition.value_locale}
        </div>
    ));
}
