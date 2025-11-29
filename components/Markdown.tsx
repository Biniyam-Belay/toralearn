import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism';

interface MarkdownProps {
  content: string;
  className?: string;
}

export const Markdown: React.FC<MarkdownProps> = ({ content, className }) => {
  return (
    <div className={`markdown-content max-w-none font-sans ${className || ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children, ...props }) => (
            <h1 className="text-4xl font-extrabold text-slate-100 mt-12 mb-6 tracking-tight border-b border-white/10 pb-4" {...props}>
              {children}
            </h1>
          ),
          h2: ({ children, ...props }) => (
            <h2 className="text-3xl font-bold text-slate-200 mt-10 mb-4 tracking-tight group flex items-center" {...props}>
              <span className="hidden group-hover:inline absolute -ml-6 text-slate-600">#</span>
              {children}
            </h2>
          ),
          h3: ({ children, ...props }) => (
            <h3 className="text-2xl font-semibold text-slate-200 mt-8 mb-3 tracking-tight" {...props}>
              {children}
            </h3>
          ),
          h4: ({ children, ...props }) => (
            <h4 className="text-xl font-semibold text-slate-300 mt-6 mb-2" {...props}>
              {children}
            </h4>
          ),
          p: ({ children, ...props }) => (
            <p className="text-lg text-slate-400 leading-relaxed mb-6" {...props}>
              {children}
            </p>
          ),
          ul: ({ children, ...props }) => (
            <ul className="list-disc list-outside ml-6 mb-6 text-slate-400 space-y-2 marker:text-slate-600" {...props}>
              {children}
            </ul>
          ),
          ol: ({ children, ...props }) => (
            <ol className="list-decimal list-outside ml-6 mb-6 text-slate-400 space-y-2 marker:text-slate-500 marker:font-medium" {...props}>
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
              className="text-indigo-400 font-medium underline decoration-2 decoration-indigo-500/30 hover:decoration-indigo-400 underline-offset-2 transition-all duration-200 hover:text-indigo-300" 
              target="_blank" 
              rel="noopener noreferrer"
              {...props}
            >
              {children}
            </a>
          ),
          blockquote: ({ children, ...props }) => (
            <blockquote className="border-l-4 border-indigo-500/50 bg-indigo-950/20 pl-6 py-4 my-8 rounded-r-lg italic text-slate-300 relative" {...props}>
              {children}
            </blockquote>
          ),
          code({ className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || '');
            const isInline = !match && !String(children).includes('\n');
            
            if (isInline) {
              return (
                <code className="bg-slate-800 text-pink-400 px-1.5 py-0.5 rounded-md text-[0.9em] font-mono font-medium border border-slate-700" {...props}>
                  {children}
                </code>
              );
            }

            return (
              <div className="my-6 rounded-xl overflow-hidden border border-white/10 bg-[#020617] shadow-lg">
                <div className="bg-white/5 px-4 py-2 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
                  </div>
                  <span className="text-xs font-mono text-slate-500 uppercase">{match?.[1] || 'code'}</span>
                </div>
                <SyntaxHighlighter
                  {...props}
                  style={vscDarkPlus}
                  language={match?.[1]}
                  PreTag="div"
                  customStyle={{
                    margin: 0,
                    padding: '1.5rem',
                    backgroundColor: '#020617', // Match editor bg
                    fontSize: '0.9rem',
                    lineHeight: '1.6',
                  }}
                  codeTagProps={{
                    style: {
                      fontFamily: '"JetBrains Mono", "Fira Code", monospace',
                    }
                  }}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              </div>
            );
          },
          table: ({ children, ...props }) => (
            <div className="overflow-x-auto my-8 rounded-lg border border-white/10 shadow-sm">
              <table className="min-w-full divide-y divide-white/10" {...props}>
                {children}
              </table>
            </div>
          ),
          thead: ({ children, ...props }) => (
            <thead className="bg-slate-900/50" {...props}>{children}</thead>
          ),
          th: ({ children, ...props }) => (
            <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider" {...props}>{children}</th>
          ),
          tbody: ({ children, ...props }) => (
            <tbody className="bg-transparent divide-y divide-white/5" {...props}>{children}</tbody>
          ),
          tr: ({ children, ...props }) => (
            <tr className="hover:bg-white/5 transition-colors" {...props}>{children}</tr>
          ),
          td: ({ children, ...props }) => (
            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300" {...props}>{children}</td>
          ),
          hr: ({ ...props }) => (
            <hr className="my-12 border-white/10" {...props} />
          ),
          img: ({ src, alt, ...props }) => (
            <figure className="my-8">
              <img 
                src={src} 
                alt={alt} 
                className="rounded-xl shadow-lg border border-white/10 w-full object-cover max-h-[500px]" 
                {...props} 
              />
              {alt && <figcaption className="text-center text-sm text-slate-500 mt-3 italic">{alt}</figcaption>}
            </figure>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
