"use client";

import { readStreamableValue } from '@ai-sdk/rsc';
import { ArrowUp, Loader2, Sparkles, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useEditorContent } from '@/contexts/EditorContentContext';
import { generate, getChatHistory } from '@/app/actions';
import { Markdown } from '@/components/Markdown';

interface ChatInterfaceProps {
  lessonTitle: string;
  lessonType: string;
  lessonDescription: string;
  projectId: string;
  previousLessons?: { title: string; description: string }[];
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ lessonTitle, lessonType, lessonDescription, projectId, previousLessons }) => {
  const systemMessage = {
    id: 'system-message',
    role: 'system',
    content: `You are an expert AI tutor. Your goal is to help the user understand a lesson.
      The current lesson is "${lessonTitle}" (${lessonType}).
      Description: ${lessonDescription}
      Keep your answers concise and related to the lesson.
      When the user asks a question, assume it's about the current lesson context unless they specify otherwise.`
  };

  const { getCurrentFileContents } = useEditorContent();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<any[]>([systemMessage]);
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    setMessages(prev => {
      const newSystem = { ...systemMessage };
      if (prev.length > 0 && prev[0].role === 'system') {
        return [newSystem, ...prev.slice(1)];
      }
      return [newSystem, ...prev];
    });
  }, [lessonTitle, lessonDescription, lessonType]);

  useEffect(() => {
    const loadHistory = async () => {
      if (!projectId) {
        setIsHistoryLoading(false);
        return;
      }
      try {
        const history = await getChatHistory(projectId);
        if (history && history.length > 0) {
          const formattedHistory = history.map((msg: any) => ({
            id: String(msg.id),
            role: msg.role,
            content: null,
            textContent: msg.content
          }));
          setMessages(prev => {
            const system = prev.find(m => m.role === 'system') || systemMessage;
            return [system, ...formattedHistory];
          });
        }
      } catch (err) {
        console.error("Failed to load chat history:", err);
      } finally {
        setIsHistoryLoading(false);
      }
    };
    loadHistory();
  }, [projectId]);

  useEffect(() => {
    // Only scroll when the number of messages changes (new message added)
    // This prevents the UI from forcefully auto-scrolling during streaming.
    if (!isHistoryLoading) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isHistoryLoading]);

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || !input.trim()) return;

    const userText = input.trim();
    setInput('');
    setIsLoading(true);
    setError(null);
    isSubmittingRef.current = true;

    const userMsg = {
      id: String(Date.now()),
      role: 'user',
      content: null,
      textContent: userText
    };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);

    try {
      const fileContents = getCurrentFileContents() || '';
      const history = newMessages
        .filter(m => m.role !== 'system')
        .map(m => {
          if (m.textContent) return { role: m.role, content: m.textContent };
          if (typeof m.content === 'string') return { role: m.role, content: m.content };
          return null;
        })
        .filter(Boolean);

      const response = await generate(
        projectId,
        fileContents,
        history,
        { title: lessonTitle, description: lessonDescription, type: lessonType },
        userText,
        previousLessons
      );

      const assistantId = String(response.id);
      setMessages((cur) => [...cur, {
        id: assistantId,
        role: 'assistant',
        content: response.ui,
        textContent: ''
      }]);

      if (response.text) {
        (async () => {
          try {
            for await (const content of readStreamableValue(response.text)) {
              setMessages((cur) => cur.map(m =>
                m.id === assistantId
                  // FIX: fallback to empty string to handle potentially undefined stream chunks
                  ? { ...m, textContent: content || '' }
                  : m
              ));
            }
          } catch (err) {
            console.error("Error reading text stream:", err);
          }
        })();
      }

    } catch (err: any) {
      console.error('Chat submission failed', err);
      setError(err);
      setMessages((cur) => [...cur, {
        id: String(Date.now()),
        role: 'assistant',
        content: <div className="text-rose-600 bg-rose-50 p-2 rounded">Error: {err.message || 'Something went wrong.'}</div>
      }]);
    } finally {
      setIsLoading(false);
      isSubmittingRef.current = false;
    }
  };

  return (
    <div className="flex flex-col h-full relative bg-transparent overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none mix-blend-overlay" />

      <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 space-y-8 no-scrollbar pb-40 relative z-10">
        {isHistoryLoading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#111]/40" />
          </div>
        ) : (
          messages.filter((m) => m.role !== 'system').map((m) => (
            <div key={m.id} className={`flex gap-3 sm:gap-4 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-in fade-in slide-in-from-bottom-2 duration-500`}>
              <div className={`
              w-8 h-8 rounded-full flex items-center justify-center shrink-0 border
              ${m.role === 'assistant'
                  ? 'bg-[#111] text-[#CCFF00] border-[#111] shadow-lg shadow-black/5'
                  : 'bg-white text-[#111]/40 border-black/[0.1] shadow-sm'
                }
            `}>
                {m.role === 'assistant' ? <Sparkles size={14} /> : <User size={14} />}
              </div>

              <div className={`flex flex-col max-w-[85%] min-w-0 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`
                text-[13px] leading-relaxed break-words shadow-sm min-w-0 max-w-full
                ${m.role === 'user'
                    ? 'bg-[#111] text-white px-5 py-3.5 rounded-[1.5rem] rounded-tr-sm font-medium shadow-md shadow-black/10'
                    : 'bg-white text-[#111] px-5 py-3.5 rounded-[1.5rem] rounded-tl-sm border border-black/[0.04]'
                  }
              `}>
                  {m.textContent ? (
                    <div className={`${m.content ? "mb-3" : ""} min-w-0 max-w-full`}>
                      <Markdown content={m.textContent} variant="chat" />
                    </div>
                  ) : (
                    m.role === 'assistant' && (
                      <div className="flex items-center gap-1.5 h-6 px-2">
                        <div className="w-1.5 h-1.5 bg-[#CCFF00] rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <div className="w-1.5 h-1.5 bg-[#CCFF00] rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <div className="w-1.5 h-1.5 bg-[#CCFF00] rounded-full animate-bounce" />
                      </div>
                    )
                  )}

                  {m.content && (
                    <div className="mt-2">
                      {m.content}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )))}

        {isLoading && (
          <div className="flex gap-4 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-[#111] flex items-center justify-center shrink-0 text-[#CCFF00] border border-[#111] shadow-lg shadow-black/5">
              <Sparkles size={14} />
            </div>
            <div className="flex items-center gap-1.5 h-8 px-2">
              <div className="w-1.5 h-1.5 bg-[#111]/20 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 bg-[#111]/20 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 bg-[#111]/20 rounded-full animate-bounce" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-black/[0.04] z-20">
        <form onSubmit={submitHandler} className="relative shadow-2xl shadow-black/[0.05] rounded-full bg-white/90 backdrop-blur-xl border border-black/[0.04] focus-within:border-black/[0.1] focus-within:shadow-xl transition-all duration-300 group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI tutor..."
            className="w-full bg-transparent border-none py-4 pl-6 pr-14 text-[14px] text-[#111] placeholder:text-[#111]/40 focus:ring-0 focus:outline-none font-medium"
            disabled={isLoading || isHistoryLoading}
          />
          <button
            type="submit"
            disabled={isLoading || isHistoryLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-[#111] hover:bg-[#333] text-white rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 shadow-sm"
          >
            <ArrowUp size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;