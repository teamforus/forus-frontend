import { useCallback, useEffect, useRef, useState } from 'react';
import { usePrevalidationRequestService } from '../../../../services/PrevalidationRequestService';
import { ResponseError } from '../../../../props/ApiResponses';
import { BATCH_SIZE } from '../../../../hooks/batch-processing/constants';
import useBatchProgress from '../../../../modules/batch-progress/hooks/useBatchProgress';
import { fileToText } from '../../../../helpers/utils';
import { PrevalidationRequestCsv, PrevalidationRequestUploadOutcome } from '../types';

export default function usePrevalidationRequestUpload(organizationId: number) {
    const prevalidationRequestService = usePrevalidationRequestService();

    const [total, setTotal] = useState(0);
    const [processed, setProcessed] = useState(0);
    const [stopping, setStopping] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [results, setResults] = useState<PrevalidationRequestUploadOutcome[]>(null);

    const stopRef = useRef(false);
    const startedRef = useRef(false);
    const mountedRef = useRef(false);

    const {
        timing,
        start: startTiming,
        startBatch: startTimingBatch,
        finish: finishTiming,
    } = useBatchProgress({ stopping });

    const stop = useCallback(() => {
        stopRef.current = true;
        setStopping(true);
    }, []);

    const start = useCallback(
        (csv: PrevalidationRequestCsv, fundId: number, file: File) => {
            if (startedRef.current || !csv.rows.length || csv.errors.length) {
                return;
            }

            startedRef.current = true;
            stopRef.current = false;
            setUploading(true);
            setStopping(false);
            setProcessed(0);

            const chunks = Math.ceil(csv.rows.length / BATCH_SIZE);

            const outcomes: PrevalidationRequestUploadOutcome[] = csv.rows.map((_, index) => ({
                index,
                status: 'unsubmitted',
            }));

            setResults([...outcomes]);
            setTotal(csv.rows.length);
            startTiming({ totalItems: csv.rows.length, totalBatches: chunks });

            const uploadBatch = (content: string, offset: number): Promise<void> => {
                if (stopRef.current || !mountedRef.current || offset >= csv.rows.length) {
                    return Promise.resolve();
                }

                const batch = csv.rows.slice(offset, offset + BATCH_SIZE);
                const completeTimingBatch = startTimingBatch(batch.length);

                return prevalidationRequestService
                    .storeBatch(organizationId, batch, fundId, {
                        name: file.name,
                        content,
                        total: csv.rows.length,
                        chunk: offset / BATCH_SIZE,
                        chunks,
                        chunkSize: BATCH_SIZE,
                    })
                    .then(() => {
                        batch.forEach((_, index) => {
                            outcomes[offset + index] = { index: offset + index, status: 'uploaded' };
                        });

                        completeTimingBatch();
                    })
                    .catch((error: ResponseError) => {
                        const rejected = error.status === 422 && !!error.data?.errors;

                        batch.forEach((_, index) => {
                            const prefix = `data.${index}`;

                            outcomes[offset + index] = rejected
                                ? {
                                      index: offset + index,
                                      status: 'failed',
                                      errors: Object.entries(error.data.errors)
                                          .filter(([key]) => {
                                              return (
                                                  !key.startsWith('data.') ||
                                                  key === prefix ||
                                                  key.startsWith(`${prefix}.`)
                                              );
                                          })
                                          .flatMap(([key, messages]) =>
                                              messages.map((message) => ({
                                                  column: key.startsWith(`${prefix}.`)
                                                      ? key.slice(prefix.length + 1)
                                                      : undefined,
                                                  message,
                                              })),
                                          ),
                                  }
                                : { index: offset + index, status: 'unknown' };
                        });

                        stopRef.current = true;
                    })
                    .then(() => {
                        if (mountedRef.current) {
                            setResults([...outcomes]);
                            setProcessed(offset + batch.length);
                        }

                        return uploadBatch(content, offset + batch.length);
                    });
            };

            fileToText(file)
                .then((content: string) => uploadBatch(content, 0))
                .catch(() => null)
                .finally(() => {
                    if (mountedRef.current) {
                        finishTiming();
                        setUploading(false);
                        setStopping(false);
                    }
                });
        },
        [finishTiming, organizationId, prevalidationRequestService, startTiming, startTimingBatch],
    );

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
            stopRef.current = true;
        };
    }, []);

    return { total, processed, uploading, stopping, results, timing, start, stop };
}
