import type { Ref } from 'react';
import { DecisionTreeDefinition, DecisionTreeLocalApplication, DecisionTreeResultNode } from '../types';
import useTranslate from '../../../../dashboard/hooks/useTranslate';

type DecisionTreeResultProps = {
    ref: Ref<HTMLButtonElement>;
    node: DecisionTreeResultNode;
    organization?: DecisionTreeDefinition;
    onApply: (application: DecisionTreeLocalApplication) => void;
};

export default function DecisionTreeResult({ ref, node, organization, onApply }: DecisionTreeResultProps) {
    const translate = useTranslate();

    const { applicationUrl, fundId, organizationId } = organization ?? {};

    return (
        <div className="decision-tree-result">
            <p className="decision-tree-result-title">{node.label}</p>

            {node.description && <p className="decision-tree-result-description">{node.description}</p>}

            {node.button && fundId && organizationId && (
                <button
                    ref={ref}
                    type="button"
                    className="button button-primary"
                    onClick={() => onApply({ fundId, organizationId })}>
                    {translate('block_decision_tree.open_application_link')}
                </button>
            )}

            {node.button && applicationUrl && (
                <a className="button button-primary" href={applicationUrl} target="_blank" rel="noopener noreferrer">
                    {translate('block_decision_tree.open_application_link')}
                </a>
            )}
        </div>
    );
}
