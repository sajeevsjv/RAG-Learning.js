import { GoogleGenAI } from "@google/genai";
import { getStatus, isRetryable } from "./retry.js";

// timeout: give up on a slow/overloaded model after 15s instead of waiting indefinitely
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API,
    httpOptions: { timeout: Number(process.env.GEMINI_TIMEOUT_MS) || 15000 },
});

// Primary model first, then fallbacks (comma-separated in GEMINI_FALLBACK_MODELS).
const MODELS = [
    process.env.GEMINI_MODEL,
    ...(process.env.GEMINI_FALLBACK_MODELS || "").split(","),
]
    .map((m) => m?.trim())
    .filter(Boolean);

const generateAnswer = async (prompt) => {

    let lastErr;

    for (const model of MODELS) {
        try {
            const response = await ai.models.generateContent({
                model,
                contents: prompt,
            });

            if (!response.text) {
                const reason = response.candidates?.[0]?.finishReason;
                const err = new Error(`Empty response from ${model} (finishReason: ${reason})`);
                err.status = 503; // treat as retryable so the next model gets a chance
                throw err;
            }

            return { text: response.text, model };
        }
        catch (err) {
            lastErr = err;
            console.warn(`[gemini] ${model} failed (${getStatus(err) ?? "no status"}): ${err.message?.slice(0, 150)}`);
            if (!isRetryable(err)) throw err; // e.g. 400 bad request / 401 bad key: other models won't help
        }
    }

    throw new Error(`All Gemini models failed. Last error: ${lastErr?.message}`);
}

export default generateAnswer;
