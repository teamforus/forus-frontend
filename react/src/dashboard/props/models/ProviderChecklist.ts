export type ProviderChecklistStepKey =
    | 'organization'
    | 'offices'
    | 'employees'
    | 'products'
    | 'app'
    | 'funds'
    | 'fund_products';

export interface ProviderChecklistPoint {
    key: string;
    title: string;
    done: boolean;
}

export interface ProviderChecklistStep {
    key: ProviderChecklistStepKey;
    title: string;
    description: string;
    button: string;
    points: Array<ProviderChecklistPoint>;
    done: number;
    total: number;
}

export default interface ProviderChecklist {
    steps: Array<ProviderChecklistStep>;
    done: number;
    total: number;
    percentage: number;
}
