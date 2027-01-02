import { DecisionTreeCategoryNode, DecisionTreeQuestionNode, DecisionTreeOption } from '../types';
import DecisionTreeOptions from './DecisionTreeOptions';

type DecisionTreeQuestionProps = {
    node: DecisionTreeQuestionNode | DecisionTreeCategoryNode;
    answer?: string;
    onAnswer: (option: DecisionTreeOption) => void;
};

export default function DecisionTreeQuestion({ node, answer, onAnswer }: DecisionTreeQuestionProps) {
    return (
        <div className="decision-tree-step">
            <h2 className="decision-tree-step-title">{node.label}</h2>

            {node.description && <p className="decision-tree-step-description">{node.description}</p>}

            <DecisionTreeOptions options={node.options} selected={answer} onSelect={onAnswer} />
        </div>
    );
}
