const mongoose = require('mongoose');

const documentChunkSchema = new mongoose.Schema({
    documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true },
    text: { type: String, required: true },
    metadata: {
        pageNumber: Number,
        startIndex: Number,
        endIndex: Number
    },
    embedding: { type: [Number], required: true }, // Vector embedding
    chunkIndex: { type: Number }
});

// Index for checking chunks of a document
documentChunkSchema.index({ documentId: 1, chunkIndex: 1 });

module.exports = mongoose.model('DocumentChunk', documentChunkSchema);
