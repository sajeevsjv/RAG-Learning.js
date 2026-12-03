import generateAnswer from "../services/geminiService.js"
import searchData from "../services/vectorSearch.js"
import contextService from "../services/contextService.js"
import createPrompt from "../services/promptService.js"



// POST /ask  { "question": "what is express?" }
export const sendQuery = async (req,res) => {
    const question = req.body?.question?.trim();

    if (!question) {
        return res.status(400).json({ error: "question is required" });
    }

    try {
        const search_res = await searchData(question);

        // nothing relevant in the knowledge base: don't spend a Gemini call on it
        if (!search_res.length) {
            return res.json({
                question,
                answer: "I don't have enough information to answer that.",
                model: null,
                sources: [],
            });
        }

        const context = contextService(search_res);
        const prompt = createPrompt(question, context);
        const { text, model } = await generateAnswer(prompt);

        return res.json({
            question,
            answer: text,
            model,
            sources: search_res.map(({ chunkId, chunkIndex, source, score }) => ({ chunkId, chunkIndex, source, score })),
        });
    }
    catch (err) {
        console.error("ASK ERR :", err);
        return res.status(502).json({ error: "Failed to generate an answer, please try again." });
    }
}