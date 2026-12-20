import { useCallback, useEffect, useRef, useState } from 'react';
import usePushApiError from '../../../../hooks/usePushApiError';
import { usePrevalidationRequestService } from '../../../../services/PrevalidationRequestService';
import { ResponseError } from '../../../../props/ApiResponses';
import { BATCH_SIZE } from '../../../../hooks/batch-processing/constants';
import useBatchProgress from '../../../../modules/batch-progress/hooks/useBatchProgress';
import { PrevalidationRequestCsv, PrevalidationRequestCsvError } from '../types';

export default function usePrevalidationRequestValidation(organizationId: number) {
    const pushApiError = usePushApiError();

    const prevalidationRequestService = usePrevalidationRequestService();

    const [checked, setChecked] = useState(0);
    const [validated, setValidated] = useState(false);
    const [validating, setValidating] = useState(false);
    const [errors, setErrors] = useState<PrevalidationRequestCsvError[]>([]);

    const runRef = useRef(0);
    const runningRef = useRef(false);

    const { timing, start: startTiming, startBatch: startTimingBatch, finish: finishTiming } = useBatchProgress();

    const reset = useCallback(() => {
        runRef.current += 1;
        runningRef.current = false;
        finishTiming();
        setChecked(0);
        setErrors([]);
        setValidated(false);
        setValidating(false);
    }, [finishTiming]);

    const validate = useCallback(
        (csv: PrevalidationRequestCsv | null, fundId: number) => {
            if (runningRef.current || !csv?.rows.length || csv.errors.length) {
                return;
            }

            reset();
            runningRef.current = true;
            setValidating(true);
            startTiming({ totalItems: csv.rows.length, totalBatches: Math.ceil(csv.rows.length / BATCH_SIZE) });

            const run = runRef.current;
            const validationErrors: PrevalidationRequestCsvError[] = [];

            const validateBatch = (offset: number): Promise<void> => {
                if (run !== runRef.current) {
                    return Promise.resolve();
                }

                if (offset >= csv.rows.length) {
                    setErrors(validationErrors);
                    setValidated(validationErrors.length === 0);
                    return Promise.resolve();
                }

                const batch = csv.rows.slice(offset, offset + BATCH_SIZE);
                const completeTimingBatch = startTimingBatch(batch.length);

                return prevalidationRequestService
                    .storeBatchValidate(organizationId, batch, fundId)
                    .then(
                        () => null,
                        (error: ResponseError) => {
                            if (run !== runRef.current) {
                                return;
                            }

                            if (error.status !== 422 || !error.data?.errors) {
                                throw error;
                            }

                            for (const [key, messages] of Object.entries(error.data.errors)) {
                                const match = /^data\.(\d+)(?:\.(.+))?$/.exec(key);

                                validationErrors.push(
                                    ...messages.map((message) => ({
                                        row: match ? csv.rowNumbers[offset + Number(match[1])] : undefined,
                                        column: match?.[2],
                                        message,
                                    })),
                                );
                            }
                        },
                    )
                    .then(() => {
                        if (run === runRef.current) {
                            completeTimingBatch();
                            setChecked(offset + batch.length);
                            return validateBatch(offset + batch.length);
                        }
                    });
            };

            validateBatch(0)
                .catch((error: ResponseError) => {
                    if (run === runRef.current) {
                        pushApiError(error);
                    }
                })
                .finally(() => {
                    if (run === runRef.current) {
                        runningRef.current = false;
                        finishTiming();
                        setValidating(false);
                    }
                });
        },
        [finishTiming, organizationId, prevalidationRequestService, pushApiError, reset, startTiming, startTimingBatch],
    );

    useEffect(() => {
        return () => {
            runRef.current += 1;
            runningRef.current = false;
        };
    }, []);

    return { checked, validating, validated, errors, timing, validate, reset };
}
