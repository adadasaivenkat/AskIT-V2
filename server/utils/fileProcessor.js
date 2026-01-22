const fs = require('fs');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');

async function extractTextFromFile(filePath, mimeType) {
    try {
        const fileBuffer = fs.readFileSync(filePath);

        if (mimeType === 'application/pdf') {
            const data = await pdf(fileBuffer);
            return data.text;
        } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            const result = await mammoth.extractRawText({ buffer: fileBuffer });
            return result.value;
        } else if (mimeType === 'text/plain') {
            return fileBuffer.toString('utf-8');
        } else {
            throw new Error(`Unsupported file type: ${mimeType}`);
        }
    } catch (error) {
        console.error('Text extraction error:', error);
        throw error;
    }
}

function chunkText(text, chunkSize = 1000, overlap = 200) {
    const chunks = [];
    let startIndex = 0;

    // Simple character-based windowing for now. 
    // Improved version could use token counters or sentence boundaries.
    while (startIndex < text.length) {
        const endIndex = Math.min(startIndex + chunkSize, text.length);
        const chunk = text.slice(startIndex, endIndex);

        chunks.push({
            text: chunk,
            startIndex,
            endIndex
        });

        if (endIndex === text.length) break;

        startIndex += (chunkSize - overlap);
    }

    return chunks;
}

module.exports = {
    extractTextFromFile,
    chunkText
};
