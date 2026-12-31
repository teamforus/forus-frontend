export const ORGANIZATION_START = '@organization-start';

export type DecisionTreeOption = {
    label: string;
    value: string;
    next: string;
    tree?: string;
};

type ChoiceBase = {
    id: string;
    label: string;
    description?: string;
    options: DecisionTreeOption[];
};

export type DecisionTreeQuestionNode = ChoiceBase & { type: 'decision' };
export type DecisionTreeCategoryNode = ChoiceBase & { type: 'category' };

export type DecisionTreeResultNode = {
    type: 'result';
    id: string;
    label: string;
    description?: string;
    eligible: boolean;
    button: boolean;
};

export type DecisionTreeNode = DecisionTreeQuestionNode | DecisionTreeCategoryNode | DecisionTreeResultNode;

export type DecisionTreeLocalApplication = {
    fundId: number;
    organizationId: number;
};

export type DecisionTreeDefinition = {
    start: string;
    nodes: Record<string, DecisionTreeNode>;
    applicationUrl?: string;
    fundId?: number;
    organizationId?: number;
};

export type DecisionTreePayload = {
    common: DecisionTreeDefinition;
    organizationTrees: Record<string, DecisionTreeDefinition>;
};
