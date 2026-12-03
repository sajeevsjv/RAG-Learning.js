const contextService = (vector_search_result)=>{

    const context_string = vector_search_result.map((res)=>res.content).join('\n\n')
    return context_string;

}


export default contextService;