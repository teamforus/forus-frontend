import type { ResponseErrorData } from '../../../../../dashboard/props/ApiResponses';
import type { LocalCriterion } from '../FundRequest';

export default function getCriterionErrors(submitted: LocalCriterion[], errors: ResponseErrorData) {
    const byId: Record<number, ResponseErrorData> = {};

    for (const [key, messages] of Object.entries(errors)) {
        const [scope, index, field] = key.split('.');
        const criterion = scope === 'records' ? submitted[Number(index)] : null;

        if (!criterion) {
            continue;
        }

        const name = field === 'value' || field === 'files' ? field : 'record';

        byId[criterion.id] ??= {};
        byId[criterion.id][name] = (byId[criterion.id][name] ?? []).concat(messages);
    }

    return byId;
}
