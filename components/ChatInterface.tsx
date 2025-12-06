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
  projectId: number;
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

  // Update system message when lesson context changes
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
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isHistoryLoading]);

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || !input.trim()) return;
    // ... rest of function remains the same ...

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
                  ? { ...m, textContent: content }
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
        content: <div className="text-destructive bg-destructive/10 p-2 rounded">Error: {err.message || 'Something went wrong.'}</div>
      }]);
    } finally {
      setIsLoading(false);
      isSubmittingRef.current = false;
    }
  };

  return (
    <div className="flex flex-col h-full relative bg-[#0A0A0A] overflow-hidden">
      {/* Noise Texture Overlay */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none mix-blend-overlay" />

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 space-y-8 no-scrollbar pb-40 relative z-10">
        {isHistoryLoading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#FF4D29]" />
          </div>
        ) : (
          messages.filter((m) => m.role !== 'system').map((m) => (
            <div key={m.id} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-in fade-in slide-in-from-bottom-2 duration-500`}>
              {/* Avatar */}
              <div className={`
              w-8 h-8 rounded-xl flex items-center justify-center shrink-0
              ${m.role === 'assistant'
                  ? 'bg-[#FF4D29]/10 text-[#FF4D29] border border-[#FF4D29]/20 shadow-[0_0_15px_rgba(255,77,41,0.1)]'
                  : 'bg-white/5 text-white/40 border border-white/5'
                }
            `}>
                {m.role === 'assistant' ? <Sparkles size={14} /> : <User size={14} />}
              </div>

              {/* Message Bubble */}
              <div className={`flex flex-col max-w-[calc(100%-3rem)] min-w-0 flex-1 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`
                text-sm leading-relaxed break-words w-full backdrop-blur-md shadow-lg overflow-hidden
                ${m.role === 'user'
                    ? 'bg-[#FF4D29]/10 text-white px-5 py-3 rounded-2xl rounded-tr-sm font-medium border border-[#FF4D29]/20 shadow-[0_0_15px_rgba(255,77,41,0.05)]'
                    : 'bg-[#111]/50 text-gray-300 px-5 py-3 rounded-2xl rounded-tl-sm border border-white/5'
                  }
              `}>
                  {/* Render Text Content (Streaming or History) */}
                  {m.textContent ? (
                    <div className={`${m.content ? "mb-3" : ""} overflow-hidden`}>
                      <Markdown content={m.textContent} variant="chat" />
                    </div>
                  ) : (
                    m.role === 'assistant' && (
                      <div className="flex items-center gap-1 h-6 px-2">
                        <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" />
                      </div>
                    )
                  )}

                  {/* Render UI Content (Tools/Components) */}
                  {m.content && (
                    <div className="mt-2 overflow-hidden">
                      {m.content}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )))}

        {isLoading && (
          <div className="flex gap-4 animate-pulse">
            <div className="w-8 h-8 rounded-xl bg-[#FF4D29]/10 flex items-center justify-center shrink-0 text-[#FF4D29] border border-[#FF4D29]/20 shadow-[0_0_15px_rgba(255,77,41,0.1)]">
              <Sparkles size={14} />
            </div>
            <div className="flex items-center gap-1 h-8 px-2">
              <div className="w-1.5 h-1.5 bg-[#FF4D29] rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 bg-[#FF4D29] rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 bg-[#FF4D29] rounded-full animate-bounce" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A] to-transparent z-20">
        <form onSubmit={submitHandler} className="relative shadow-2xl rounded-2xl bg-[#111]/80 backdrop-blur-xl border border-white/10 focus-within:border-[#FF4D29]/50 focus-within:ring-1 focus-within:ring-[#FF4D29]/50 transition-all duration-300 group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI tutor..."
            className="w-full bg-transparent border-none py-4 pl-5 pr-14 text-sm text-white placeholder:text-white/20 focus:ring-0 focus:outline-none font-medium"
            disabled={isLoading || isHistoryLoading}
          />
          <button
            type="submit"
            disabled={isLoading || isHistoryLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[#FF4D29] hover:bg-[#FF3D19] text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 shadow-lg shadow-[#FF4D29]/20 group-focus-within:shadow-[#FF4D29]/40"
          >
            <ArrowUp size={16} />
          </button>
        </form>
        <div className="text-center mt-3 flex items-center justify-center gap-2 opacity-30">
          <Sparkles size={10} className="text-[#FF4D29]" />
          <p className="text-[10px] text-white font-medium tracking-[0.2em] uppercase">Neural Link Active</p>
          <Sparkles size={10} className="text-[#FF4D29]" />
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
