const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: { type: String, enum: ['user', 'bot'], required: true },
  text: { type: String, required: true },
  source: { type: String }, // 'document', 'web', 'gemini'
  sourceDocs: [{
    filename: String,
    documentId: mongoose.Schema.Types.ObjectId
  }],
  confidence: { type: Number },
  timestamp: { type: Date, default: Date.now }
});

const conversationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  messages: [messageSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Conversation', conversationSchema); 