// Errors where trying again (or trying another model) can help:
// 404 model not found, 429 rate limit, 5xx server trouble,
// and errors with no HTTP status at all (timeouts / network drops).
const RETRYABLE_STATUS = new Set([404, 429, 500, 502, 503, 504]);

export const getStatus = (err) => err?.status ?? err?.code;

export const isRetryable = (err) => {
    const status = getStatus(err);
    return typeof status !== "number" || RETRYABLE_STATUS.has(status);
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Runs fn, retrying retryable errors with exponential backoff (1s, 2s, 4s ...).
export const withRetry = async (fn, { retries = 3, baseDelayMs = 1000, label = "request" } = {}) => {
    for (let attempt = 0; ; attempt++) {
        try {
            return await fn();
        }
        catch (err) {
            if (attempt >= retries || !isRetryable(err)) throw err;
            const delay = baseDelayMs * 2 ** attempt;
            console.warn(`[retry] ${label} failed (${getStatus(err) ?? "no status"}), retrying in ${delay}ms`);
            await sleep(delay);
        }
    }
};
