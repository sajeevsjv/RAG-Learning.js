import "dotenv/config";
import crypto from "node:crypto";
import mongoConnect from "../db/mongoConnect.js";

import { generateEmbedding } from "./embeddingService.js";
import { data as defaultData } from "./data/mern.js";
import { chunkByParagraph } from "./chunking1.js";
import knowledge from "../db/models/knowledge.js";


await mongoConnect();

// How many embedding requests run at the same time (avoids 429 rate limits).
const EMBED_CONCURRENCY = 5;

const hashChunk = (source, chunk) =>
  crypto.createHash("sha256").update(`${source}:${chunk}`).digest("hex");

export const saveChunks = async (data = defaultData, source = "mern") => {
  try {
    const chunks = chunkByParagraph(data).map((content, index) => ({
      content,
      chunkIndex: index,
      chunkId: hashChunk(source, content),
    }));
    const currentIds = chunks.map((c) => c.chunkId);

    // chunkId is a hash of the content, so if the id already exists the text is unchanged
    // and its stored embedding is still valid: no need to call the embedding API again.
    const existing = await knowledge.find({ chunkId: { $in: currentIds } }, { chunkId: 1 }).lean();
    const existingIds = new Set(existing.map((doc) => doc.chunkId));
    const newChunks = chunks.filter((c) => !existingIds.has(c.chunkId));

    // embed only the new chunks, a few at a time
    for (let i = 0; i < newChunks.length; i += EMBED_CONCURRENCY) {
      const batch = newChunks.slice(i, i + EMBED_CONCURRENCY);
      const vectors = await Promise.all(batch.map((c) => generateEmbedding(c.content)));
      batch.forEach((c, j) => (c.embedding = vectors[j]));
    }

    const operations = chunks.map((c) => ({
      updateOne: {
        filter: { chunkId: c.chunkId },
        update: {
          // existing chunks: only refresh their position; new chunks: store everything
          $set: c.embedding
            ? { content: c.content, embedding: c.embedding, chunkIndex: c.chunkIndex, source }
            : { chunkIndex: c.chunkIndex },
        },
        upsert: !!c.embedding,
      },
    }));

    if (operations.length) await knowledge.bulkWrite(operations);

    // remove old chunks from this source (e.g. from a previous chunk size) so they don't pollute search
    const { deletedCount } = await knowledge.deleteMany({ source, chunkId: { $nin: currentIds } });

    console.log(
      `Knowledge chunks synced: ${newChunks.length} new, ${chunks.length - newChunks.length} unchanged, ${deletedCount} removed`
    );
  } catch (err) {
    console.error("Error while saving chunks:", err);
  }
};
