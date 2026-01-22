import React from 'react';
import ReactMarkdown from 'react-markdown';

const API_URL = import.meta.env.VITE_API_URL;

const ChatBubble = ({ sender, text, source, sourceDocs, confidence }) => {
  const isUser = sender === 'user';
  const isWelcomeMessage = text.includes("I'm Asv, your AI assistant");

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`rounded-lg p-3 sm:p-4 max-w-[85%] sm:max-w-[75%] lg:max-w-[70%] ${isUser
        ? 'bg-blue-600 text-white'
        : 'bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm text-gray-900 dark:text-gray-100'
        }`}>
        {isUser ? (
          <p className="whitespace-pre-wrap break-words text-sm sm:text-base">
            {text}
          </p>
        ) : (
          <div className="text-sm sm:text-base">
            <ReactMarkdown
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline && match ? (
                    <div className="my-3">
                      <pre className="bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 rounded-lg overflow-auto font-mono text-sm text-gray-800 dark:text-gray-100">
                        <code className={className} {...props}>
                          {children}
                        </code>
                      </pre>
                    </div>
                  ) : (
                    <code className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
                      {children}
                    </code>
                  );
                },
                strong({ children }) {
                  return <strong className="font-bold">{children}</strong>;
                },
                p({ children }) {
                  return <p className="mb-2 last:mb-0">{children}</p>;
                },
                ul({ children }) {
                  return <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>;
                },
                ol({ children }) {
                  return <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>;
                },
                li({ children }) {
                  return <li className="ml-2">{children}</li>;
                },
                a({ children, href }) {
                  return (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline transition-colors"
                    >
                      {children}
                    </a>
                  );
                },
                blockquote({ children }) {
                  return <blockquote className="border-l-4 border-blue-200 dark:border-blue-900 pl-4 italic my-2 text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 py-2 pr-2 rounded-r">{children}</blockquote>;
                },
                h1({ children }) {
                  return <h1 className="text-xl font-bold mb-2">{children}</h1>;
                },
                h2({ children }) {
                  return <h2 className="text-lg font-bold mb-2">{children}</h2>;
                },
                h3({ children }) {
                  return <h3 className="text-base font-bold mb-2">{children}</h3>;
                },
                table({ children }) {
                  return <div className="overflow-x-auto my-2"><table className="min-w-full border border-gray-300 dark:border-gray-600">{children}</table></div>;
                },
                th({ children }) {
                  return <th className="border border-gray-300 dark:border-gray-600 px-2 py-1 bg-gray-100 dark:bg-gray-700 font-bold">{children}</th>;
                },
                td({ children }) {
                  return <td className="border border-gray-300 dark:border-gray-600 px-2 py-1">{children}</td>;
                }
              }}
            >
              {text}
            </ReactMarkdown>

            {/* Source Indicator */}
            {source && (
              <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400 flex flex-wrap items-center gap-1">
                <span className="font-semibold">Source:</span>
                {sourceDocs && sourceDocs.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {sourceDocs.map((doc, idx) => (
                      <a
                        key={doc.documentId || idx}
                        href={`${API_URL}/api/documents/view/${doc.documentId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-600 dark:text-green-400 hover:underline flex items-center gap-1"
                      >
                        {doc.filename}
                        {idx < sourceDocs.length - 1 && <span className="text-gray-300 ml-1">|</span>}
                      </a>
                    ))}
                  </div>
                ) : (
                  <span className={source.toLowerCase().includes('web') ? 'text-blue-500' : 'text-green-600 dark:text-green-400'}>
                    {source}
                  </span>
                )}
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
};

export default ChatBubble;