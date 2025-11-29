"use client";

import { useChat } from '@ai-sdk/react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Markdown } from './Markdown';

interface ChatInterfaceProps {
  lessonTitle: string;
  lessonType: string;
  lessonDescription: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ lessonTitle, lessonType, lessonDescription }) => {
  const systemMessage = {
    id: 'system-message',
    role: 'system',
    content: `You are an expert AI tutor. Your goal is to help the user understand a lesson.
      The current lesson is "${lessonTitle}" (${lessonType}).
      Description: ${lessonDescription}
      Keep your answers concise and related to the lesson.
      When the user asks a question, assume it's about the current lesson context unless they specify otherwise.`
  };

  // call SDK hook defensively — some SDK versions expose different shapes
  let sdkChat: any = null;
  try {
    // keep this invocation as a hook call; if the SDK is incompatible it may throw and we'll fallback
    // eslint-disable-next-line react-hooks/rules-of-hooks
    sdkChat = useChat?.() as any;
  } catch (_) {
    sdkChat = null;
  }

  const messages: any[] = sdkChat?.messages ?? [];
  const isLoading = sdkChat?.isLoading ?? false;
  const error = sdkChat?.error ?? null;

  // Local input state so the textbox remains editable regardless of SDK shape
  const [localInput, setLocalInput] = useState('');
  // Local messages so we can update UI when streaming/fallback is used
  const [localMessages, setLocalMessages] = useState<any[]>(sdkChat?.messages ?? [systemMessage]);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [localMessages]);

  // keep SDK messages in sync when they change
  useEffect(() => {
    try {
      if (Array.isArray(sdkChat?.messages)) setLocalMessages([...sdkChat.messages]);
    } catch (_) {}
  }, [sdkChat?.messages]);

  const onSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = (localInput || '').trim();
    if (!text) return;

    setLocalError(null);
    setLoading(true);

    const userMsg = { id: String(Date.now()), role: 'user', content: text };
    setLocalMessages((cur) => [...cur, userMsg]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: text }] }),
      });

      const reader = (res.body as any)?.getReader?.();
      if (reader) {
        const decoder = new TextDecoder();
        let done = false;
        const assistantId = String(Date.now() + 1);
        // insert assistant placeholder
        setLocalMessages((cur) => {
          const out = [...cur];
          out.push({ id: assistantId, role: 'assistant', content: '' });
          return out;
        });

        while (!done) {
          const { value, done: d } = await reader.read();
          if (value) {
            const chunk = decoder.decode(value, { stream: true });
            setLocalMessages((cur) => {
              const c = [...cur];
              const idx = c.findIndex((m) => m.id === assistantId);
              if (idx >= 0) {
                c[idx] = { ...c[idx], content: (c[idx].content || '') + chunk };
              } else {
                c.push({ id: assistantId, role: 'assistant', content: chunk });
              }
              return c;
            });
          }
          done = !!d;
        }
      } else {
        const body = await res.text();
        let assistantText: string | null = null;
        try {
          const j = JSON.parse(body);
          if (typeof j.result === 'string') assistantText = j.result;
          else if (typeof j.text === 'string') assistantText = j.text;
          else if (typeof j === 'string') assistantText = j;
        } catch (_) {
          if (body && body.trim()) assistantText = body;
        }

        if (assistantText) {
          setLocalMessages((cur) => [...cur, { id: String(Date.now() + 2), role: 'assistant', content: assistantText }]);
        }
      }

      setLoading(false);
      setLocalInput('');
    } catch (err) {
      console.error('submit failed', err);
      setLocalError(err);
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col bg-[#0f172a]/40 backdrop-blur-md h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
  {localMessages.filter((m) => m.role !== 'system').map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-linear-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-[10px] font-bold mr-2 mt-1 shadow-lg shadow-purple-500/20 shrink-0">
                AI
              </div>
            )}
            <div className={`max-w-[85%] rounded-2xl p-3 text-sm ${m.role === 'user' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/10' : 'bg-white/5 text-slate-200'}`}>
              {m.role === 'assistant' ? (
                <Markdown content={String(m.content ?? '')} />
              ) : (
                <div>{String(m.content ?? '')}</div>
              )}
            </div>
          </div>
        ))}

        {(loading || isLoading) && (
          <div className="flex items-center gap-2 ml-8">
            <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
            <span className="text-sm text-slate-400">AI is thinking...</span>
          </div>
        )}

        {(localError || error) && (
          <div className="text-red-400 text-sm p-3 border border-red-500/50 rounded-lg">
            Error: {String((localError ?? error)?.message ?? (localError ?? error))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
  <form onSubmit={onSubmit} className="p-4 border-t border-white/5 bg-black/80 backdrop-blur shrink-0">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-linear-to-r from-indigo-500 to-purple-600 rounded-xl opacity-0 group-hover:opacity-40 transition duration-500 blur-sm" />

          <input
            type="text"
            value={localInput}
            onChange={(e) => setLocalInput(e.target.value)}
            placeholder="Ask your AI tutor..."
            className="relative w-full bg-[#0f172a] border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none placeholder:text-slate-500"
            disabled={isLoading}
          />

          <button
            type="submit"
            disabled={isLoading || !(localInput || '').trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;