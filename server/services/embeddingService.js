import { GoogleGenAI } from "@google/genai"
import { withRetry } from "./retry.js";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API,
    httpOptions: { timeout: Number(process.env.GEMINI_TIMEOUT_MS) || 15000 },
})

// taskType:
//  "RETRIEVAL_DOCUMENT" -> for chunks you store in the DB
//  "RETRIEVAL_QUERY"    -> for the user's question at search time
export const generateEmbedding = async (text, taskType = "RETRIEVAL_DOCUMENT") => {

    if (!text || !text.trim()) {
        throw new Error("text can't be empty")
    }

    // There's only one embedding model whose vectors match what's stored in the DB,
    // so instead of falling back to another model we retry the same one with backoff.
    const response = await withRetry(
        () => ai.models.embedContent({
            model: "gemini-embedding-001",
            contents: text,
            config: {
                taskType,
                outputDimensionality: 768
            }
        }),
        { label: "embedding" }
    )

    const vector = response.embeddings[0].values;

    // gemini-embedding-001 only returns normalized vectors at 3072 dims.
    // At 768 dims we must normalize ourselves (length = 1) so scores are comparable.
    const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
    return vector.map((v) => v / magnitude);

}
