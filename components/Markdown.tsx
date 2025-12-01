"use client";

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneLight } from 'react-syntax-highlighter/dist/cjs/styles/prism';

interface MarkdownProps {
  content: string;
  className?: string;
  variant?: 'lesson' | 'chat' | 'minimal';
  title?: string;
}

export const Markdown: React.FC<MarkdownProps> = ({ content, className, variant = 'lesson', title }) => {
  const isChat = variant === 'chat';
  const isMinimal = variant === 'minimal';

  return (
    <div className={`markdown-content font-sans break-words ${isChat ? 'text-sm w-full' : 'max-w-none'} ${className || ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children, ...props }) => {
            // Check if the H1 matches the provided title to avoid duplication
            if (title && typeof children === 'string' && children.toLowerCase().trim() === title.toLowerCase().trim()) {
              return null;
            }
            // Also check if it starts with "Lesson X:" which is common LLM output
            if (typeof children === 'string' && /^Lesson \d+:/.test(children)) {
              return null;
            }

            return (
              <h1 className={isChat
                ? "text-lg font-bold text-slate-900 mt-4 mb-2"
                : "text-4xl font-extrabold text-slate-900 mt-12 mb-6 tracking-tight border-b border-slate-200 pb-4"} {...props}>
                {children}
              </h1>
            );
          },
          h2: ({ children, ...props }) => (
            <h2 className={isChat
              ? "text-base font-bold text-slate-800 mt-3 mb-2"
              : "text-3xl font-bold text-slate-800 mt-10 mb-4 tracking-tight group flex items-center"} {...props}>
              {!isChat && <span className="hidden group-hover:inline absolute -ml-6 text-slate-400">#</span>}
              {children}
            </h2>
          ),
          h3: ({ children, ...props }) => (
            <h3 className={isChat
              ? "text-sm font-bold text-slate-800 mt-2 mb-1"
              : "text-2xl font-semibold text-slate-800 mt-8 mb-3 tracking-tight"} {...props}>
              {children}
            </h3>
          ),
          h4: ({ children, ...props }) => (
            <h4 className={isChat
              ? "text-sm font-semibold text-slate-700 mt-2 mb-1"
              : "text-xl font-semibold text-slate-700 mt-6 mb-2"} {...props}>
              {children}
            </h4>
          ),
          p: ({ children, ...props }) => (
            <p className={isChat
              ? "text-slate-700 leading-relaxed mb-2 last:mb-0"
              : "text-lg text-slate-600 leading-relaxed mb-6"} {...props}>
              {children}
            </p>
          ),
          ul: ({ children, ...props }) => (
            <ul className={isChat
              ? "list-disc list-outside ml-4 mb-2 space-y-1 text-slate-700"
              : "list-disc list-outside ml-6 mb-6 text-slate-600 space-y-2 marker:text-slate-400"} {...props}>
              {children}
            </ul>
          ),
          ol: ({ children, ...props }) => (
            <ol className={isChat
              ? "list-decimal list-outside ml-4 mb-2 space-y-1 text-slate-700"
              : "list-decimal list-outside ml-6 mb-6 text-slate-600 space-y-2 marker:text-slate-500 marker:font-medium"} {...props}>
              {children}
            </ol>
          ),
          li: ({ children, ...props }) => (
            <li className="pl-1 leading-relaxed" {...props}>
              {children}
            </li>
          ),
          a: ({ children, href, ...props }) => (
            <a
              href={href}
              className="text-indigo-600 font-medium underline decoration-2 decoration-indigo-200 hover:decoration-indigo-500 underline-offset-2 transition-all duration-200 hover:text-indigo-700"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            >
              {children}
            </a>
          ),
          blockquote: ({ children, ...props }) => (
            <blockquote className={isChat
              ? "border-l-2 border-indigo-400 bg-indigo-50/50 pl-3 py-2 my-2 rounded-r text-slate-600 italic text-xs"
              : "border-l-4 border-indigo-500/50 bg-indigo-50 pl-6 py-4 my-8 rounded-r-lg italic text-slate-600 relative"} {...props}>
              {children}
            </blockquote>
          ),
          code({ className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !match && !String(children).includes('\n');

            if (isInline) {
              // Clean any accidental surrounding backticks and whitespace
              const cleanContent = String(children).trim().replace(/^`+|`+$/g, '');
              return (
                <code className={isChat
                  ? "bg-slate-100 text-pink-600 px-1 py-0.5 rounded text-xs font-mono border border-slate-200"
                  : "bg-slate-100 text-pink-600 px-1.5 py-0.5 rounded-md text-[0.9em] font-mono font-medium border border-slate-200 not-prose"} {...props}>
                  {cleanContent}
                </code>
              );
            }

            return (
              <div className={
                isChat
                  ? "my-2 rounded-lg overflow-hidden border border-slate-200 bg-white max-w-full"
                  : isMinimal
                    ? "my-6 overflow-hidden bg-slate-50/50 rounded-lg not-prose" // Minimal: No border, subtle bg
                    : "my-6 rounded-xl overflow-hidden border border-slate-200 bg-white not-prose"
              }>
                {!isChat && !isMinimal && (
                  <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-400/20 border border-red-400/50"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-400/20 border border-yellow-400/50"></div>
                      <div className="w-3 h-3 rounded-full bg-green-400/20 border border-green-400/50"></div>
                    </div>
                    <span className="text-xs font-mono text-slate-500 uppercase">{match?.[1] || 'code'}</span>
                  </div>
                )}
                <SyntaxHighlighter
                  {...props}
                  style={oneLight}
                  language={match?.[1]}
                  PreTag="div"
                  customStyle={{
                    margin: 0,
                    padding: isChat ? '0.75rem' : '1.5rem',
                    backgroundColor: isMinimal ? 'transparent' : '#ffffff',
                    fontSize: isChat ? '0.8rem' : '0.9rem',
                    lineHeight: '1.6',
                    overflowX: 'auto',
                  }}
                  codeTagProps={{
                    style: {
                      fontFamily: '"JetBrains Mono", "Fira Code", monospace',
                    }
                  }}
                >
                  {String(children).replace(/\n$/, '').replace(/^`+|`+$/g, '')}
                </SyntaxHighlighter>
              </div>
            );
          },
          table: ({ children, ...props }) => (
            <div className={isChat
              ? "overflow-x-auto my-2 rounded border border-slate-200"
              : "overflow-x-auto my-8 rounded-lg border border-slate-200 shadow-sm"}>
              <table className="min-w-full divide-y divide-slate-200" {...props}>
                {children}
              </table>
            </div>
          ),
          thead: ({ children, ...props }) => (
            <thead className="bg-slate-50" {...props}>{children}</thead>
          ),
          th: ({ children, ...props }) => (
            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider" {...props}>{children}</th>
          ),
          tbody: ({ children, ...props }) => (
            <tbody className="bg-transparent divide-y divide-slate-100" {...props}>{children}</tbody>
          ),
          tr: ({ children, ...props }) => (
            <tr className="hover:bg-slate-50 transition-colors" {...props}>{children}</tr>
          ),
          td: ({ children, ...props }) => (
            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600" {...props}>{children}</td>
          ),
          hr: ({ ...props }) => (
            <hr className={isChat ? "my-4 border-slate-200" : "my-12 border-slate-200"} {...props} />
          ),
          img: ({ src, alt, ...props }) => (
            <figure className={isChat ? "my-2" : "my-8"}>
              <img
                src={src}
                alt={alt}
                className={`rounded-xl shadow-lg border border-slate-200 w-full object-cover ${isChat ? 'max-h-[200px]' : 'max-h-[500px]'}`}
                {...props}
              />
              {alt && <figcaption className="text-center text-sm text-slate-500 mt-3 italic">{alt}</figcaption>}
            </figure>
          ),
          pre: ({ children }) => <>{children}</>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
