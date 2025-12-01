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
  const [error, setError] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadHistory = async () => {
      if (!projectId) return;
      try {
        const history = await getChatHistory(projectId);
        if (history && history.length > 0) {
          const formattedHistory = history.map((msg: any) => ({
            id: String(msg.id),
            role: msg.role,
            content: <Markdown content={msg.content} variant="chat" />,
            textContent: msg.content
          }));
          setMessages([systemMessage, ...formattedHistory]);
        }
      } catch (err) {
        console.error("Failed to load chat history:", err);
      }
    };
    loadHistory();
  }, [projectId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    setInput('');
    setIsLoading(true);
    setError(null);

    const userMsg = {
      id: String(Date.now()),
      role: 'user',
      content: <Markdown content={userText} variant="chat" />,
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
            for await (const delta of readStreamableValue(response.text)) {
              setMessages((cur) => cur.map(m =>
                m.id === assistantId
                  ? { ...m, textContent: (m.textContent || '') + delta }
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
    }
  };

  return (
    <div className="flex flex-col h-full relative bg-background">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar pb-40">
        {messages.filter((m) => m.role !== 'system').map((m) => (
          <div key={m.id} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            {/* Avatar */}
            <div className={`
              w-8 h-8 rounded-lg flex items-center justify-center shrink-0
              ${m.role === 'assistant'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground'
              }
            `}>
              {m.role === 'assistant' ? <Sparkles size={14} /> : <User size={14} />}
            </div>

            {/* Message Bubble */}
            <div className={`flex flex-col max-w-[85%] min-w-0 ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`
                text-sm leading-relaxed break-words overflow-hidden
                ${m.role === 'user'
                  ? 'bg-muted text-foreground px-5 py-3 rounded-2xl rounded-tr-sm font-medium'
                  : 'text-foreground w-full font-normal'
                }
              `}>
                {m.content}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0 text-primary-foreground">
              <Sparkles size={14} />
            </div>
            <div className="flex items-center gap-1 h-8 px-2">
              <div className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background/95 to-transparent z-20">
        <form onSubmit={submitHandler} className="relative shadow-lg rounded-2xl bg-background border border-border focus-within:border-primary/20 focus-within:ring-4 focus-within:ring-primary/5 transition-all duration-300">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI tutor..."
            className="w-full bg-transparent border-none py-4 pl-5 pr-14 text-sm text-foreground placeholder:text-muted-foreground focus:ring-0 focus:outline-none font-medium"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
          >
            <ArrowUp size={16} />
          </button>
        </form>
        <div className="text-center mt-3">
          <p className="text-[10px] text-muted-foreground font-medium tracking-wide uppercase">AI Tutor • ToraLearn</p>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
