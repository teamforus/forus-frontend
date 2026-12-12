export type PrevalidationRequestRow = { [key: string]: string };

export type PrevalidationRequestCsvError = { row?: number; column?: string; message: string };

export type PrevalidationRequestCsv = {
    headers: string[];
    rows: PrevalidationRequestRow[];
    rowNumbers: number[];
    errors: PrevalidationRequestCsvError[];
    warnings: string[];
};

export type PrevalidationRequestUploadOutcome = {
    index: number;
    status: 'uploaded' | 'failed' | 'unknown' | 'unsubmitted';
    errors?: Array<{ column?: string; message: string }>;
};
