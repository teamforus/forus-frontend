import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import DecisionTreeQuestion from './elements/DecisionTreeQuestion';
import DecisionTreeResult from './elements/DecisionTreeResult';
import {
    DecisionTreeOption,
    DecisionTreeDefinition,
    DecisionTreePayload,
    DecisionTreeLocalApplication,
    ORGANIZATION_START,
} from './types';
import useTranslate from '../../../dashboard/hooks/useTranslate';

type TreeStepState = {
    nodeId: string;
    answer?: string;
};

type DecisionTreeProps = {
    data: DecisionTreePayload;
    hidden: boolean;
    onApply: (application: DecisionTreeLocalApplication) => void;
};

type ResolvedTree = {
    tree: DecisionTreeDefinition;
    organization?: DecisionTreeDefinition;
};

const mergeTrees = (common: DecisionTreeDefinition, extra: DecisionTreeDefinition[]): DecisionTreeDefinition => ({
    start: common.start,
    nodes: Object.assign({}, common.nodes, ...extra.map((tree) => tree.nodes)),
});

const resolveTree = (
    common: DecisionTreeDefinition,
    subTrees: Record<string, DecisionTreeDefinition>,
    steps: TreeStepState[],
): ResolvedTree => {
    const active: DecisionTreeDefinition[] = [];
    let tree = common;
    let organization: DecisionTreeDefinition | undefined;

    for (const step of steps) {
        const nodeId = step.nodeId === ORGANIZATION_START ? organization?.start : step.nodeId;
        const node = nodeId ? tree.nodes[nodeId] : undefined;

        if (step.answer === undefined || !node || node.type === 'result') {
            continue;
        }

        const slug = node.options.find((option) => option.value === step.answer)?.tree;
        const subTree = slug ? subTrees[slug] : undefined;

        if (subTree && !active.includes(subTree)) {
            active.push(subTree);
            tree = mergeTrees(common, active);
            organization = subTree;
        }
    }

    return { tree, organization };
};

export default function DecisionTree({ data, hidden, onApply }: DecisionTreeProps) {
    const translate = useTranslate();

    const { common, organizationTrees } = data;

    const [steps, setSteps] = useState<TreeStepState[]>([{ nodeId: common.start }]);

    const treeRoot = useRef<HTMLDivElement>(null);
    const applyButton = useRef<HTMLButtonElement>(null);

    const { tree, organization } = useMemo(() => {
        return resolveTree(common, organizationTrees, steps);
    }, [common, organizationTrees, steps]);

    const nodeFor = (nodeId: string) =>
        tree.nodes[nodeId === ORGANIZATION_START ? (organization?.start ?? '') : nodeId];

    const atStart = steps.length === 1;
    const lastNode = nodeFor(steps[steps.length - 1].nodeId);
    const finished = !lastNode || lastNode.type === 'result';

    const handleAnswer = useCallback((stepIndex: number, option: DecisionTreeOption) => {
        setSteps((prev) => [
            ...prev.slice(0, stepIndex),
            { ...prev[stepIndex], answer: option.value },
            { nodeId: option.next },
        ]);
    }, []);

    const restart = useCallback(() => setSteps([{ nodeId: common.start }]), [common.start]);

    useLayoutEffect(() => {
        if (hidden || atStart) {
            treeRoot.current?.closest('.app-root')?.scrollTo({ top: 0 });
        } else {
            applyButton.current?.focus();
        }
    }, [hidden, atStart]);

    return (
        <div ref={treeRoot} className="block block-decision-tree" hidden={hidden}>
            <h1 className="decision-tree-title">{translate('block_decision_tree.open_application_link')}</h1>

            {steps.map((step, index) => {
                const node = nodeFor(step.nodeId);

                if (!node) {
                    return (
                        <div key={`${step.nodeId}-${index}`} role="alert" className="decision-tree-result">
                            {translate('block_decision_tree.route_not_available')}
                        </div>
                    );
                }

                if (node.type === 'result') {
                    return (
                        <DecisionTreeResult
                            key={node.id}
                            ref={applyButton}
                            node={node}
                            organization={organization}
                            onApply={onApply}
                        />
                    );
                }

                return (
                    <DecisionTreeQuestion
                        key={`${step.nodeId}-${index}`}
                        node={node}
                        answer={step.answer}
                        onAnswer={(option) => handleAnswer(index, option)}
                    />
                );
            })}

            {finished && (
                <div>
                    <button type="button" className="button button-primary-outline" onClick={restart}>
                        {translate('block_decision_tree.restart')}
                    </button>
                </div>
            )}
        </div>
    );
}
