import knowledge from "../db/models/knowledge.js";
import { generateEmbedding } from "./embeddingService.js";

// Results scoring below this are treated as "not relevant".
// Atlas cosine scores range 0..1 (score = (1 + cosine) / 2). With gemini-embedding-001
// off-topic questions still score ~0.74-0.75 and on-topic chunks ~0.82+, so 0.78 sits between.
const MIN_SCORE = Number(process.env.MIN_SCORE) || 0.78;

const searchData = async (question, { limit = 3, minScore = MIN_SCORE } = {}) => {

    const queryEmbedding = await generateEmbedding(question, "RETRIEVAL_QUERY");

    const results = await knowledge.aggregate([{
        $vectorSearch: {
            index: "vector_index",
            path: "embedding",
            queryVector: queryEmbedding,
            numCandidates: 100,
            limit
        }
    }, {
        $project: {
            content: 1,
            source: 1,
            chunkIndex: 1,
            chunkId: 1,
            _id: 0,
            score: {
                $meta: "vectorSearchScore"
            },
        }
    }, {
        $match: { score: { $gte: minScore } }
    }]);

    return results;

}

export default searchData;
