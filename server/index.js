// Suppress dotenv debug messages completely
process.env.DOTENV_DEBUG = 'false';
process.env.DEBUG = '';

// Suppress console.log temporarily during dotenv load
const originalLog = console.log;
console.log = () => { };

require('dotenv').config({ silent: true, debug: false, override: true });

// Restore console.log
console.log = originalLog;

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI).then(() => {
  console.log('MongoDB connected');

  // Clean up any existing sessions with invalid message data
  const Session = require('./models/Session');
  const Conversation = require('./models/Conversation');

  // Remove messages without text field
  Session.updateMany(
    { 'messages.text': { $exists: false } },
    { $pull: { messages: { text: { $exists: false } } } }
  ).catch(err => {
    console.error('Error cleaning up sessions:', err);
  });

  // Remove messages with empty text
  Session.updateMany(
    { 'messages.text': { $in: [null, '', undefined] } },
    { $pull: { messages: { text: { $in: [null, '', undefined] } } } }
  ).catch(err => {
    console.error('Error cleaning up sessions with empty messages:', err);
  });

  // Same cleanup for conversations
  Conversation.updateMany(
    { 'messages.text': { $exists: false } },
    { $pull: { messages: { text: { $exists: false } } } }
  ).catch(err => {
    console.error('Error cleaning up conversations:', err);
  });

  Conversation.updateMany(
    { 'messages.text': { $in: [null, '', undefined] } },
    { $pull: { messages: { text: { $in: [null, '', undefined] } } } }
  ).catch(err => {
    console.error('Error cleaning up conversations with empty messages:', err);
  });
}).catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/chat', require('./routes/chat'));
app.use('/api/documents', require('./routes/documents'));
app.use('/api/history', require('./routes/history'));
app.use('/api/sessions', require('./routes/sessions'));

app.get("/", (req, res) => {
  res.send("AskIT backend is running!");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AskIT backend running on port ${PORT}`);
});