//next : thers is any issue while chunking with a specific chunksize, like lossing sentence meaning / context 

// chunks : [
//   'MERN Stack is a',
//   'JavaScript technology stack. React',
//   'is used to build',
//   'user interfaces. Node.js provides',
//   'the JavaScript runtime. Express',
//   'helps build backend APIs.',
//   'MongoDB stores application data.'
// ]


// so we use chunkSize with chunkOverlap

// Suppose:
// - Chunk size = 6
// - Overlap = 2
// Then:
// \[
// 6-2=4
// \]

// So instead of moving forward by 6 words, we move forward by 4 words.



const data = "React is a JavaScript library used to build user interfaces. React components are reusable."


export const chunking = (text, chunkSize,overlap)=>{

    let words = text.trim().split(/\s+/);
    // console.log("words1 :",words.length);

    if(chunkSize <=0 || overlap <=0 || chunkSize <=overlap){
        throw new Error("invalid chunksize or overlap");
    }

    const chunks = []

    for(let i=0; i<words.length; i+= chunkSize-overlap){
        let chunk = words.slice(i, i+chunkSize);
        chunks.push(chunk.join(" "));
        if(i + chunkSize >= words.length) break; // stop: last chunk already reached the end
    }


    return chunks


}


// Better for RAG: keep each paragraph (one topic) together so meaning isn't cut mid-sentence.
// Paragraphs longer than maxWords fall back to word chunking with overlap.
export const chunkByParagraph = (text, maxWords = 120, overlap = 20)=>{

    return text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .flatMap((p) => p.split(/\s+/).length > maxWords ? chunking(p, maxWords, overlap) : [p]);

}
