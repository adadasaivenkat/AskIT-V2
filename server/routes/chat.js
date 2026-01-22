const express = require('express');
const router = express.Router();
const Conversation = require('../models/Conversation');
const { generateEmbedding, generateAnswer, generateWebAnswer } = require('../utils/embeddingService');
const { findSimilarChunks } = require('../utils/vectorSearch');

// Suppress dotenv debug messages
process.env.DOTENV_DEBUG = 'false';
require('dotenv').config({ silent: true, debug: false });

// POST /api/chat
router.post('/', async (req, res) => {
  const { userId, message } = req.body;
  if (!userId || !message || message.trim() === '') {
    return res.status(400).json({ error: 'userId and message required' });
  }

  // Find or create conversation
  let convo = await Conversation.findOne({ userId });
  if (!convo) {
    convo = new Conversation({ userId, messages: [] });
  }
  convo.messages.push({ sender: 'user', text: message.trim() });

  let botReply = null;
  let source = 'unknown'; // 'document' or 'web'
  let confidence = 0;
  let usedChunks = [];
  let thisMessageSourceDocs = [];

  try {
    // 1. Generate Query Embedding
    const queryEmbedding = await generateEmbedding(message);

    // 2. Find Relevant Chunks (Hybrid Search with Smart NLP Check)
    const rawChunks = await findSimilarChunks(queryEmbedding, 15);

    // Improved NLP Stop Words List
    const stopWords = new Set([
      'what', 'this', 'that', 'with', 'from', 'where', 'when', 'does', 'know', 'tell', 'about',
      'who', 'is', 'are', 'was', 'were', 'the', 'and', 'for', 'how', 'can', 'you', 'your', 'his', 'her',
      'they', 'them', 'their', 'there', 'has', 'had', 'been', 'being', 'which', 'whom'
    ]);

    // Extract core 'Distinguisher' keywords (nouns/entities)
    const keywords = message.toLowerCase()
      .split(/[^a-zA-Z0-9]/)
      .filter(w => w.length >= 3 && !stopWords.has(w));

    const similarChunks = rawChunks.filter(c => {
      const text = c.text.toLowerCase();

      // If we found specific keywords (like "Sai" or "MVGR"), 
      // we REQUIRE at least one of them to be present in the chunk.
      // Otherwise, the chunk is likely a "semantic accident" (junk match).
      if (keywords.length > 0) {
        const hasKeyword = keywords.some(kw => text.includes(kw));
        return hasKeyword && c.score >= 0.35;
      }

      // If no unique keywords (e.g., user asks "Tell me everything"), stay strict
      return c.score >= 0.55;
    });

    // Format context
    let context = "";
    if (similarChunks.length > 0) {
      context = similarChunks.map((chunk, index) => {
        const filename = (chunk.documentId && chunk.documentId.filename) ? chunk.documentId.filename : "Unknown Document";
        return `[Document: ${filename}] (Score: ${chunk.score.toFixed(2)}):
${chunk.text}
`;
      }).join("\n\n");
    }

    // 3. Generate Answer from Documents
    let ragResponse = await generateAnswer(context, message);

    // Check if it's a "Not Found" response or all matches were too weak
    if (ragResponse.toLowerCase().includes("i could not find the answer in the uploaded documents") ||
      similarChunks.length === 0
    ) {

      console.log("RAG failed or low relevance. Falling back to Web.");
      // 4. Fallback to Web Search
      botReply = await generateWebAnswer(message);
      source = 'Web';
      confidence = 0.8;

    } else {
      botReply = ragResponse;
      // Extract unique filename and IDs from filtered chunks
      const seenDocs = new Set();
      const sourceDocs = [];
      similarChunks.forEach(c => {
        if (c.documentId && !seenDocs.has(c.documentId._id.toString())) {
          seenDocs.add(c.documentId._id.toString());
          sourceDocs.push({
            filename: c.documentId.filename,
            documentId: c.documentId._id
          });
        }
      });

      source = sourceDocs.map(d => d.filename).join(', ');
      confidence = similarChunks.length > 0 ? similarChunks[0].score : 0;
      usedChunks = similarChunks;
      thisMessageSourceDocs = sourceDocs;
    }

  } catch (err) {
    console.error('Chat processing error:', err.message);

    if (err.message === 'QUOTA_EXCEEDED') {
      botReply = "Quota exceeded, please try again tomorrow! 🔑";
    } else if (err.message === 'MODEL_OVERLOADED') {
      botReply = "Google's AI servers are currently overloaded. Please wait a moment and try again! ⏳";
    } else {
      botReply = 'Sorry, I encountered an error while processing your request.';
    }

    source = 'error';
  }

  // Save to conversation
  convo.messages.push({
    sender: 'bot',
    text: botReply.trim(),
    source,
    sourceDocs: thisMessageSourceDocs || [],
    confidence
  });
  await convo.save();

  // Return response
  res.json({
    reply: botReply,
    messages: convo.messages,
    source,
    sourceDocs: thisMessageSourceDocs || [],
    confidence,
    sources: usedChunks.map(c => ({ text: c.text, score: c.score }))
  });
});

module.exports = router;