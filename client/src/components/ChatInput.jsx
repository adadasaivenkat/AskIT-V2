import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

const ChatInput = ({ onSendMessage, loading }) => {
  const [input, setInput] = useState('');
  const [baseInput, setBaseInput] = useState('');

  // Setup speech recognition hook
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable,
    error // Destructure error to see why it fails
  } = useSpeechRecognition();

  // Sync transcript with input
  useEffect(() => {
    if (listening) {
      // Combine the text that was there before listening started with the current transcript
      const spacer = baseInput && transcript ? ' ' : '';
      setInput(baseInput + spacer + transcript);
    }
  }, [transcript, listening, baseInput]);

  // Debugging logs
  useEffect(() => {
    console.log('Speech Recognition Debug Info:');
    console.log('- Browser Supports Speech Recognition:', browserSupportsSpeechRecognition);
    console.log('- Microphone Available:', isMicrophoneAvailable);
  }, [browserSupportsSpeechRecognition, isMicrophoneAvailable]);

  useEffect(() => {
    if (error) {
      console.error('Speech Recognition Error:', error);
    }
  }, [error]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    onSendMessage(input.trim());
    setInput('');
    setBaseInput('');
    resetTranscript();
  };

  const handleMicClick = (e) => {
    e.preventDefault();

    // Check if browser supports it
    if (!browserSupportsSpeechRecognition) {
      alert("Your browser doesn't support speech recognition.");
      return;
    }

    if (listening) {
      console.log('Stopping listening...');
      SpeechRecognition.stopListening();
    } else {
      if (!isMicrophoneAvailable) {
        console.warn('Microphone is reported as unavailable.');
        // We still try to start, but log it.
      }
      console.log('Starting listening...');
      // Start listening
      setBaseInput(input); // Lock in current text
      resetTranscript();   // Clear previous speech buffer
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  return (
    <div className="p-2 sm:p-4 border-t border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
      <form className="flex gap-2 sm:gap-2 items-center" onSubmit={handleSubmit}>
        <Input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            // If user types while listening, we need to update baseInput so transcript doesn't overwrite it
            if (!listening) {
              setBaseInput(e.target.value);
            }
          }}
          placeholder="Type your message..."
          disabled={loading}
          className="flex-1 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
        />
        <div className="flex gap-2">
          {browserSupportsSpeechRecognition && (
            <Button
              type="button"
              variant="outline"
              onClick={handleMicClick}
              className={`${listening ? 'bg-red-500 text-white hover:bg-red-600 hover:text-white' : 'bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-400 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/20 dark:hover:text-blue-300'} h-9 w-9 sm:h-10 sm:w-10 p-0 border-gray-200 dark:border-gray-800 shrink-0`}
              aria-label={listening ? 'Stop listening' : 'Start voice input'}
              disabled={loading}
            >
              <Mic className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          )}
          <Button
            type="submit"
            className="h-9 w-9 sm:h-10 sm:w-10 p-0 bg-blue-600 hover:bg-blue-700 text-white shrink-0"
            disabled={loading || !input.trim()}
          >
            <Send className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ChatInput;