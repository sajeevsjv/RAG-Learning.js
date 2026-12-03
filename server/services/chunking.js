const data = `MERN Stack is a JavaScript technology stack.
React is used to build user interfaces.
Node.js provides the JavaScript runtime.
Express helps build backend APIs.
MongoDB stores application data.`

const chunking = (text, chunkSize)=>{

    //step:1 convert para to words

    const words = data.trim().split(/\s+/)

    console.log("words :", words);
    
    
    const chunks = []

    for(let i=0; i<words.length; i+=chunkSize){

        let chunk = words.slice(i, i+chunkSize);

        chunks.push(chunk.join(" "))

    }

   console.log("chunks :", chunks);

}


chunking(data,4);


