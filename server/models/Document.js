const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
    filename: { type: String, required: true },
    contentType: { type: String, required: true }, // 'application/pdf', 'text/plain', etc.
    uploadDate: { type: Date, default: Date.now },
    size: { type: Number },
    path: { type: String } // Path to stored file if needed, or we might just rely on chunks
});

module.exports = mongoose.model('Document', documentSchema);
