const batchSize = Number(localStorage.getItem('dashboard_batch_size'));

export const BATCH_SIZE = Number.isInteger(batchSize) && batchSize >= 1 && batchSize <= 100 ? batchSize : 50;
