const createPrompt = (question, context)=>{
    const prompt = `
     You are a helpful AI assistant.

        Answer the user's question using only the
        information provided in the context.

        If the answer is not available in the context,
        clearly say that you don't have enough information.

        CONTEXT : ${context}

        QUESTION : ${question}

        ANSWER :       
`


return prompt;
}

export default createPrompt;

