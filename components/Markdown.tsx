"use client";

import React, { useEffect, useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism';

interface MarkdownProps {
  content: string;
  className?: string;
  variant?: 'lesson' | 'chat' | 'minimal';
  title?: string;
}

// Wrap in React.memo so the component only evaluates when props change
export const Markdown: React.FC<MarkdownProps> = React.memo(({ content, className, variant = 'lesson', title }) => {
  const isChat = variant === 'chat';
  const isMinimal = variant === 'minimal';
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Memoizing the components object is CRITICAL for text streaming. 
  // It prevents React from unmounting and remounting DOM nodes on every streamed chunk.
  const components = useMemo<any>(() => ({
    h1: ({ children, ...props }: any) => {
      if (title && typeof children === 'string' && children.toLowerCase().trim() === title.toLowerCase().trim()) {
        return null;
      }
      if (typeof children === 'string' && /^Lesson \d+:/.test(children)) {
        return null;
      }

      return (
        <h1 className={isChat
          ? "text-[15px] font-bold text-inherit mt-4 mb-2"
          : "text-4xl md:text-5xl font-extrabold text-[#111] mt-16 mb-8 tracking-tight leading-[1.05]"} {...props}>
          {children}
        </h1>
      );
    },
    h2: ({ children, ...props }: any) => (
      <h2 className={isChat
        ? "text-[14px] font-bold text-inherit mt-3 mb-2"
        : "text-2xl md:text-3xl font-bold text-[#111] mt-12 mb-6 tracking-tight leading-[1.1] group flex items-center"} {...props}>
        {children}
      </h2>
    ),
    h3: ({ children, ...props }: any) => (
      <h3 className={isChat
        ? "text-[13px] font-bold text-inherit mt-2 mb-1"
        : "text-xl font-bold text-[#111] mt-8 mb-4 tracking-tight"} {...props}>
        {children}
      </h3>
    ),
    h4: ({ children, ...props }: any) => (
      <h4 className={isChat
        ? "text-[13px] font-bold text-inherit mt-2 mb-1"
        : "text-lg font-bold text-[#111] mt-6 mb-3 tracking-tight"} {...props}>
        {children}
      </h4>
    ),
    p: ({ children, ...props }: any) => (
      <p className={isChat
        ? "text-inherit leading-relaxed mb-3 last:mb-0"
        : "text-[16px] md:text-[18px] text-[#111]/80 leading-[1.7] mb-6 font-medium"} {...props}>
        {children}
      </p>
    ),
    ul: ({ children, ...props }: any) => (
      <ul className={isChat
        ? "list-disc list-outside ml-4 mb-3 space-y-1 text-inherit"
        : "list-disc list-outside ml-6 mb-8 text-[#111]/80 space-y-2 marker:text-[#111]/40 font-medium"} {...props}>
        {children}
      </ul>
    ),
    ol: ({ children, ...props }: any) => (
      <ol className={isChat
        ? "list-decimal list-outside ml-4 mb-3 space-y-1 text-inherit"
        : "list-decimal list-outside ml-6 mb-8 text-[#111]/80 space-y-2 marker:text-[#111]/60 marker:font-bold font-medium"} {...props}>
        {children}
      </ol>
    ),
    li: ({ children, ...props }: any) => (
      <li className="pl-2 leading-relaxed" {...props}>
        {children}
      </li>
    ),
    a: ({ children, href, ...props }: any) => (
      <a
        href={href}
        className="font-bold underline decoration-2 decoration-current/30 hover:decoration-current underline-offset-4 transition-all duration-200"
        target="_blank"
        rel="noopener noreferrer"
        {...props}
      >
        {children}
      </a>
    ),
    blockquote: ({ children, ...props }: any) => (
      <blockquote className={isChat
        ? "border-l-2 border-current bg-current/5 pl-4 py-2 my-2 rounded-r-lg text-inherit opacity-80 italic text-[12px] font-medium"
        : "border-l-4 border-[#CCFF00] bg-[#CCFF00]/5 pl-6 py-5 my-10 rounded-r-2xl italic text-[#111]/70 relative font-medium shadow-sm border border-transparent"} {...props}>
        {children}
      </blockquote>
    ),
    code({ node, inline, className, children, ...props }: any) {
      const match = /language-(\w+)/.exec(className || '');
      
      // Use react-markdown's native inline prop if available, otherwise fallback
      const isInline = inline || (!match && !String(children || '').includes('\n'));

      if (isInline) {
        const cleanContent = String(children || '').trim().replace(/^`+|`+$/g, '');
        return (
          <code className={isChat
            ? "bg-current/5 text-inherit px-1.5 py-0.5 rounded-md text-[12px] font-mono border border-current/10 font-bold break-words whitespace-pre-wrap"
            : "bg-white text-[#111] px-2 py-0.5 rounded-md text-[0.9em] font-mono font-bold border border-black/[0.08] shadow-sm not-prose break-words whitespace-pre-wrap"} {...props}>
            {cleanContent}
          </code>
        );
      }

      return (
        <div className={
          isChat
            ? "my-4 rounded-[1rem] overflow-hidden border border-black/[0.04] bg-[#111] shadow-xl shadow-black/5 max-w-full"
            : isMinimal
              ? "my-6 overflow-hidden bg-[#111] rounded-[1.5rem] not-prose shadow-2xl shadow-black/10"
              : "my-10 rounded-[1.5rem] overflow-hidden border border-black/[0.04] bg-[#111] not-prose shadow-2xl shadow-black/10"
        }>
          {!isChat && !isMinimal && (
            <div className="bg-black/20 px-6 py-3 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-white/10"></div>
                <div className="w-3.5 h-3.5 rounded-full bg-white/10"></div>
                <div className="w-3.5 h-3.5 rounded-full bg-white/10"></div>
              </div>
              <span className="text-[11px] font-bold font-mono text-white/40 uppercase tracking-widest">{match?.[1] || 'code'}</span>
            </div>
          )}
          {mounted && (
              <SyntaxHighlighter
              {...props}
              style={oneDark}
              language={match?.[1] || 'text'}
              PreTag="div"
              customStyle={{
                  margin: 0,
                  padding: isChat ? '1rem' : '1.5rem',
                  backgroundColor: '#111', 
                  fontSize: isChat ? '13px' : '14px',
                  lineHeight: '1.6',
                  overflowX: 'auto',
              }}
              codeTagProps={{
                  style: {
                  fontFamily: '"JetBrains Mono", "Fira Code", monospace',
                  }
              }}
              >
              {String(children || '').replace(/\n$/, '').replace(/^`+|`+$/g, '')}
              </SyntaxHighlighter>
          )}
        </div>
      );
    },
    table: ({ children, ...props }: any) => (
      <div className={isChat
        ? "overflow-x-auto my-4 rounded-xl border border-black/[0.04] bg-white shadow-sm"
        : "overflow-x-auto my-10 rounded-[1.5rem] border border-black/[0.04] bg-white shadow-lg"}>
        <table className="min-w-full divide-y divide-black/[0.04]" {...props}>
          {children}
        </table>
      </div>
    ),
    thead: ({ children, ...props }: any) => (
      <thead className="bg-black/[0.02]" {...props}>{children}</thead>
    ),
    th: ({ children, ...props }: any) => (
      <th className="px-6 py-4 text-left text-[11px] font-bold text-[#111]/40 uppercase tracking-widest" {...props}>{children}</th>
    ),
    tbody: ({ children, ...props }: any) => (
      <tbody className="bg-transparent divide-y divide-black/[0.04]" {...props}>{children}</tbody>
    ),
    tr: ({ children, ...props }: any) => (
      <tr className="hover:bg-black/[0.02] transition-colors" {...props}>{children}</tr>
    ),
    td: ({ children, ...props }: any) => (
      <td className="px-6 py-4 whitespace-nowrap text-[14px] text-[#111]/70 font-medium" {...props}>{children}</td>
    ),
    hr: ({ ...props }: any) => (
      <hr className={isChat ? "my-6 border-black/[0.04]" : "my-14 border-black/[0.04]"} {...props} />
    ),
    img: ({ src, alt, ...props }: any) => (
      <figure className={isChat ? "my-4" : "my-10"}>
        <img
          src={src}
          alt={alt}
          className={`rounded-[1.5rem] shadow-xl shadow-black/5 border border-black/[0.04] w-full object-cover ${isChat ? 'max-h-[250px]' : 'max-h-[600px]'}`}
          {...props}
        />
        {alt && <figcaption className="text-center text-[12px] font-medium text-[#111]/40 mt-4 italic">{alt}</figcaption>}
      </figure>
    ),
    pre: ({ children }: any) => <>{children}</>,
  }), [isChat, isMinimal, title, mounted]);

  return (
    <div className={`markdown-content font-sans break-words ${isChat ? 'text-[13px] w-full' : 'max-w-none'} ${className || ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});

Markdown.displayName = 'Markdown';