import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import DOMPurify from 'dompurify';
import {
  Bot,
  User,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  Search,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import CardRenderer from './CardRenderer';
import { ENTITY_TYPE_LABELS } from '../../services/aiApi';
import { Message } from '../../types/chat';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface MessageBubbleProps {
  message: Message;
  copiedId: string | null;
  expandedSources: string | null;
  onCopy: (id: string, content: string) => void;
  onFeedback: (id: string, feedback: 'positive' | 'negative') => void;
  onToggleSources: (id: string) => void;
}

// ─── Markdown helpers ─────────────────────────────────────────────────────────

// Sanitize href props to prevent javascript: protocol injection
const safeLinkProps = (href: string | undefined) => {
  if (!href) return {};
  const sanitized = DOMPurify.sanitize(href, { ALLOWED_URI_REGEXP: /^(https?|\/)/i });
  if (!sanitized) return {};
  const isExternal = sanitized.startsWith('http');
  return {
    href: sanitized,
    ...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {}),
  };
};

const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  // Sanitize raw HTML in AI output before rehype-raw processes it
  // Allows safe formatting tags but strips scripts, iframes, event handlers
  const sanitizedContent = DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'code', 'pre', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span', 'div', 'sup', 'sub'],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'class', 'className'],
  });

  return (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    rehypePlugins={[rehypeRaw]}
    components={{
      // Code blocks with syntax highlighting
      code({ node, className, children, ...props }: any) {
        const match = /language-(\w+)/.exec(className || '');
        const inline = !match;

        // Intercept ```card blocks → render structured AI cards
        if (match && match[1] === 'card') {
          return <CardRenderer rawJson={String(children).replace(/\n$/, '')} />;
        }

        return !inline ? (
          <SyntaxHighlighter
            style={oneDark as any}
            language={match![1]}
            PreTag="div"
            className="rounded-xl text-sm my-3 overflow-x-auto"
            {...props}
          >
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        ) : (
          <code
            className="px-1.5 py-0.5 rounded text-sm font-mono"
            style={{ background: '#2a2a2a', color: '#c084fc' }}
            {...props}
          >
            {children}
          </code>
        );
      },
      // Tables
      table: ({ children }) => (
        <div className="overflow-x-auto my-3">
          <table className="min-w-full border-collapse border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm">
            {children}
          </table>
        </div>
      ),
      thead: ({ children }) => (
        <thead style={{ background: '#1a1a1a' }}>{children}</thead>
      ),
      th: ({ children }) => (
        <th className="px-3 py-2 text-left font-semibold text-sm" style={{ border: '1px solid #2a2a2a', color: '#d1d5db' }}>
          {children}
        </th>
      ),
      td: ({ children }) => (
        <td className="px-3 py-2 text-sm" style={{ border: '1px solid #2a2a2a', color: '#9ca3af' }}>
          {children}
        </td>
      ),
      h1: ({ children }) => (
        <h1 className="text-xl font-bold mt-5 mb-2" style={{ color: '#f3f4f6' }}>{children}</h1>
      ),
      h2: ({ children }) => (
        <h2 className="text-lg font-bold mt-4 mb-2" style={{ color: '#e5e7eb' }}>{children}</h2>
      ),
      h3: ({ children }) => (
        <h3 className="text-base font-semibold mt-3 mb-1" style={{ color: '#e5e7eb' }}>{children}</h3>
      ),
      // Links
      a: ({ href, children }) => {
        const linkProps = safeLinkProps(href);
        return (
          <a
            {...linkProps}
            className="hover:underline font-medium"
            style={{ color: '#a78bfa' }}
          >
            {children}
          </a>
        );
      },
      // Lists
      ul: ({ children }) => (
        <ul className="list-disc list-outside ml-5 space-y-1 my-2" style={{ color: '#d1d5db' }}>
          {children}
        </ul>
      ),
      ol: ({ children }) => (
        <ol className="list-decimal list-outside ml-5 space-y-1 my-2" style={{ color: '#d1d5db' }}>
          {children}
        </ol>
      ),
      li: ({ children }) => <li className="leading-relaxed">{children}</li>,
      // Paragraphs
      p: ({ children }) => (
        <p className="leading-relaxed mb-2" style={{ color: '#d1d5db' }}>{children}</p>
      ),
      // Block quotes
      blockquote: ({ children }) => (
        <blockquote className="pl-4 my-3 italic" style={{ borderLeft: '3px solid #7c3aed', color: '#9ca3af' }}>
          {children}
        </blockquote>
      ),
      // Horizontal rule
      hr: () => <hr className="my-4" style={{ borderColor: '#2a2a2a' }} />,
      // Strong/bold
      strong: ({ children }) => (
        <strong className="font-semibold" style={{ color: '#f9fafb' }}>{children}</strong>
      ),
      // Emphasis/italic
      em: ({ children }) => <em className="italic" style={{ color: '#d1d5db' }}>{children}</em>,
    }}
  >
    {sanitizedContent}
  </ReactMarkdown>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  copiedId,
  expandedSources,
  onCopy,
  onFeedback,
  onToggleSources,
}) => (
  <motion.div
    key={message.id}
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.2 }}
    className={`flex gap-3 items-start ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
  >
    {/* Avatar — small circle, no shadow */}
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
      style={{
        background:
          message.role === 'user'
            ? 'linear-gradient(135deg, #059669, #10b981)'
            : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
      }}
    >
      {message.role === 'user' ? (
        <User className="w-4 h-4 text-white" />
      ) : (
        <Bot className="w-4 h-4 text-white" />
      )}
    </div>

    {/* Content */}
    <div className={`flex-1 min-w-0 ${message.role === 'user' ? 'flex flex-col items-end' : ''}`}>
      <div
        className={`rounded-2xl px-4 py-3 max-w-[85%] md:max-w-[78%] ${
          message.role === 'user' ? '' : ''
        }`}
        style={{
          background:
            message.role === 'user'
              ? '#1e1e1e'
              : 'transparent',
          border: message.role === 'user' ? '1px solid #2a2a2a' : 'none',
          padding: message.role === 'assistant' ? '0' : undefined,
        }}
      >
        {message.role === 'user' ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed" style={{ color: '#e5e7eb' }}>
            {message.content}
          </p>
        ) : (
          <div className="prose prose-sm max-w-none text-sm leading-relaxed">
            {message.content ? (
              <MarkdownRenderer content={message.content} />
            ) : null}
            {message.isStreaming && (
              <span
                className="inline-block w-2 h-4 animate-pulse ml-0.5 rounded-sm align-middle"
                style={{ background: '#7c3aed' }}
              />
            )}
          </div>
        )}
      </div>

      {/* Sources */}
      {message.role === 'assistant' &&
        message.sources &&
        message.sources.length > 0 && (
          <div className="mt-2 max-w-[85%] md:max-w-[80%]">
            <button
              onClick={() => onToggleSources(message.id)}
              className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              <Search className="w-3 h-3" />
              {message.sources.length} platform sources found
              <ChevronRight
                className={`w-3 h-3 transition-transform ${
                  expandedSources === message.id ? 'rotate-90' : ''
                }`}
              />
            </button>
            <AnimatePresence>
              {expandedSources === message.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-2 flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}>
                    {message.sources.map((src, i) => {
                      const meta = ENTITY_TYPE_LABELS[src.type];
                      return (
                        <a
                          key={i}
                          href={src.url}
                          className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg border dark:border-gray-700 border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:border-blue-700 dark:hover:border-blue-500 transition-colors text-left max-w-xs group"
                        >
                          <span className="text-base flex-shrink-0">
                            {meta?.icon || '📄'}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate group-hover:text-blue-600 dark:hover:text-blue-300 dark:text-blue-400 dark:group-hover:text-blue-400">
                              {src.title}
                            </p>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400">
                              {meta?.label} &bull; {src.relevance}% match
                            </p>
                          </div>
                          <ExternalLink className="w-3 h-3 text-gray-400 dark:text-gray-500 dark:text-gray-400 flex-shrink-0 group-hover:text-blue-500" />
                        </a>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

      {/* Actions */}
      {message.role === 'assistant' && !message.isStreaming && message.content && (
        <div className="flex items-center gap-1 mt-2">
          <button
            id={`copy-msg-${message.id}`}
            onClick={() => onCopy(message.id, message.content)}
            className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:text-gray-400 dark:hover:text-gray-300 touch-manipulation"
            title="Copy"
          >
            {copiedId === message.id ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => onFeedback(message.id, 'positive')}
            className={`p-2 min-h-[44px] min-w-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors touch-manipulation ${
              message.feedback === 'positive'
                ? 'text-green-500'
                : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
            title="Good response"
          >
            <ThumbsUp className="w-4 h-4" />
          </button>
          <button
            onClick={() => onFeedback(message.id, 'negative')}
            className={`p-2 min-h-[44px] min-w-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition-colors touch-manipulation ${
              message.feedback === 'negative'
                ? 'text-red-500'
                : 'text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
            title="Bad response"
          >
            <ThumbsDown className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Timestamp */}
      <p className="text-[10px] text-gray-400 dark:text-gray-600 dark:text-gray-400 mt-1 px-1">
        {new Date(message.timestamp).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        })}
      </p>
    </div>
  </motion.div>
);

export default MessageBubble;
