import mongoose from "mongoose"


const knowledgeSchema = new mongoose.Schema({
    content: {
        type: String,
        required: true
    },
    embedding: {
        type: [Number],
        required: true
    },
    chunkIndex: {
        type: Number,
        required: true
    },
    source: {
        type: String,
        required: true
    },
    chunkId: {
        type: String,
        required: true,
        unique: true,
    }
},
    {
        timestamps: true
    }
)

export default mongoose.model("knowledgeChunk", knowledgeSchema)