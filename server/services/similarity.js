const VectorA = [1,2,3]
const VectorB = [2,4,6]


const findSimilarity = (a,b)=>{

let dotProduct = 0

for(let i=0; i<a.length; i++){
    dotProduct+= a[i]*b[i]
}


const magnitudeA = Math.sqrt(
    a.reduce((sum,value)=>{
        return sum += value**2
    },0)
)

const magnitudeB = Math.sqrt(
    b.reduce((sum,value)=> sum += value**2,0)
)

return  dotProduct / (magnitudeA * magnitudeB)

}


console.log(findSimilarity(VectorA,VectorB));