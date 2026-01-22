const DocumentChunk = require('../models/DocumentChunk');

// Calculate cosine similarity between two vectors
function cosineSimilarity(vecA, vecB) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function findSimilarChunks(queryEmbedding, limit = 5) {
    try {
        // 1. Fetch all chunks (optimization: output only _id and embedding)
        // In a production app with Atlas, use $vectorSearch aggregation stage instead.
        const chunks = await DocumentChunk.find({}, 'embedding documentId text metadata').populate('documentId', 'filename').lean();

        // 2. Calculate similarity for each
        const scoredChunks = chunks.map(chunk => ({
            ...chunk,
            score: cosineSimilarity(queryEmbedding, chunk.embedding)
        }));

        // 3. Sort by score descending
        scoredChunks.sort((a, b) => b.score - a.score);

        // 4. Return top K
        return scoredChunks.slice(0, limit);

    } catch (error) {
        console.error('Error in vector search:', error);
        throw error;
    }
}

module.exports = {
    findSimilarChunks
};
