import React, { useRef, useEffect } from 'react';
import ChatBubble from './ChatBubble';

const ChatWindow = ({ messages, loading }) => {
  const chatEndRef = useRef(null);
  const WELCOME_MSG = "Hello! I'm Asv, your AI assistant. How can I help you today?";

  useEffect(() => {
    // Use timeout to ensure DOM update is complete before scrolling
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 100);
  }, [messages, loading]);

  return (
    <div className="h-full w-full overflow-hidden">
      <div className="h-full overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4 pb-6">
        {messages.length === 0 ? (
          <ChatBubble sender="bot" text={WELCOME_MSG} />
        ) : (
          <>
            {messages.map((msg, idx) => (
              <ChatBubble
                key={msg._id || idx}
                sender={msg.sender}
                text={msg.text}
                source={msg.source}
                sourceDocs={msg.sourceDocs}
                confidence={msg.confidence}
              />
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm rounded-lg p-3 max-w-xs">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={chatEndRef} />
      </div>
    </div>
  );
};

export default ChatWindow;