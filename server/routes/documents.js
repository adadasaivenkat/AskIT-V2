const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const Document = require('../models/Document');
const DocumentChunk = require('../models/DocumentChunk');
const { extractTextFromFile, chunkText } = require('../utils/fileProcessor');
const { generateEmbedding } = require('../utils/embeddingService');

// Configure multer with 10MB limit
const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// POST /api/documents/upload
router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { originalname, mimetype, path: tempPath, size } = req.file;

        // 1. Create Document Entry
        const document = new Document({
            filename: originalname,
            contentType: mimetype,
            size: size,
            path: tempPath // storing local path for now, maybe delete later
        });
        await document.save();

        // 2. Process File (Extract Text)
        let extractedText = '';
        try {
            extractedText = await extractTextFromFile(tempPath, mimetype);
        } catch (err) {
            await Document.findByIdAndDelete(document._id);
            fs.unlinkSync(tempPath);
            return res.status(500).json({ error: 'Failed to extract text from file.' });
        }

        if (!extractedText || extractedText.trim().length === 0) {
            await Document.findByIdAndDelete(document._id);
            fs.unlinkSync(tempPath);
            return res.status(400).json({ error: 'Extracted text is empty.' });
        }

        // 3. Chunk Text
        const textChunks = chunkText(extractedText);

        // 4. Generate Embeddings & Save Chunks
        const chunkPromises = textChunks.map(async (chunkData, index) => {
            const embedding = await generateEmbedding(chunkData.text);
            return {
                documentId: document._id,
                text: chunkData.text,
                metadata: {
                    startIndex: chunkData.startIndex,
                    endIndex: chunkData.endIndex
                },
                embedding: embedding,
                chunkIndex: index
            };
        });

        const chunksToSave = await Promise.all(chunkPromises);
        await DocumentChunk.insertMany(chunksToSave);

        // Cleanup: Remove uploaded file if not needed anymore (or keep it)
        // fs.unlinkSync(tempPath); 

        res.status(201).json({ message: 'Document processed successfully', documentId: document._id, chunks: chunksToSave.length });

    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Server error during upload.' });
    }
});

// GET /api/documents
router.get('/', async (req, res) => {
    try {
        const documents = await Document.find().sort({ uploadDate: -1 });
        res.json(documents);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch documents.' });
    }
});

// DELETE /api/documents/:id
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Find document to get path (if we want to delete file)
        const doc = await Document.findById(id);
        if (!doc) return res.status(404).json({ error: 'Document not found' });

        // Delete chunks
        await DocumentChunk.deleteMany({ documentId: id });

        // Delete document
        await Document.findByIdAndDelete(id);

        // Optional: Delete physical file if exists
        if (doc.path && fs.existsSync(doc.path)) {
            try {
                fs.unlinkSync(doc.path);
            } catch (e) { console.error("Error deleting file:", e); }
        }

        res.json({ message: 'Document deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete document.' });
    }
});

// GET /api/documents/view/:id
router.get('/view/:id', async (req, res) => {
    try {
        console.log('Viewing document:', req.params.id);
        const doc = await Document.findById(req.params.id);
        if (!doc) {
            console.log('Document not found in DB');
            return res.status(404).json({ error: 'Document not found' });
        }

        console.log('Document file path:', doc.path);
        if (!doc.path || !fs.existsSync(doc.path)) {
            console.log('File does not exist on disk at:', doc.path);
            return res.status(404).json({ error: 'File not found on server' });
        }

        // Set the original filename for the download/view
        res.setHeader('Content-Type', doc.contentType);
        // Inline means view in browser if possible, attachment means download
        res.setHeader('Content-Disposition', `inline; filename="${doc.filename}"`);

        const absolutePath = path.resolve(doc.path);
        console.log('Sending file:', absolutePath);
        res.sendFile(absolutePath);
    } catch (error) {
        console.error('Error in view route:', error);
        res.status(500).json({ error: 'Failed to retrieve document.' });
    }
});

module.exports = router;
