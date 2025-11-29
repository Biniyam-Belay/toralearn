"use client";

import { useChat } from '@ai-sdk/react';
import { ArrowRight, Loader2 } from 'lucide-react';
import React, { useRef, useEffect, useState } from 'react';
// use 'any' for messages to avoid SDK type mismatch across versions

interface ChatInterfaceProps {
   lessonTitle: string;
   lessonType: string;
   lessonDescription: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ lessonTitle, lessonType, lessonDescription }) => {
   const systemMessage: any = {
      id: 'system-message',
      role: 'system',
      content: `You are an expert AI tutor. Your goal is to help the user understand a lesson.
      The current lesson is "${lessonTitle}" (${lessonType}).
      Description: ${lessonDescription}
      Keep your answers concise and related to the lesson.
      When the user asks a question, assume it's about the current lesson context unless they specify otherwise.`
   };

   // The ai SDK types vary between versions. Cast to `any` so runtime shape differences
   // don't cause TypeScript errors here. We still validate messages below.
   const chat = useChat({
      api: '/api/chat',
      initialMessages: [systemMessage],
   } as any) as any;

   console.log('chat object:', chat);
      console.log('raw chat.messages:', chat.messages);

   const messages: any[] = chat.messages || [];

   // Helper to extract human-readable text from different SDK message shapes.
   const getMessageText = (m: any) => {
      if (!m) return '';
      try {
         // common: plain string
         if (typeof m === 'string') return m;

         // some SDKs put text on `.content` (string) or `.content.text` or `.text`
         if (typeof m.content === 'string') return m.content;
         if (m?.content?.text && typeof m.content.text === 'string') return m.content.text;
         if (typeof m.text === 'string') return m.text;

         // other SDKs put text in `parts` arrays: [{type: 'text', text: '...'}]
         if (Array.isArray(m.parts)) {
            return m.parts.map((p: any) => (typeof p === 'string' ? p : p?.text ?? '')).filter(Boolean).join(' ');
         }

         // sometimes content is an array of parts
         if (Array.isArray(m.content)) {
            return m.content.map((p: any) => (typeof p === 'string' ? p : p?.text ?? JSON.stringify(p))).join(' ');
         }

         // other shapes used by some SDKs
         if (typeof m.message === 'string') return m.message;
         if (m?.output?.text && typeof m.output.text === 'string') return m.output.text;
         if (m?.output?.content && typeof m.output.content === 'string') return m.output.content;

         // lastly, try to stringify some small content edge
         if (m?.content && typeof m.content === 'object') {
            if (typeof m.content.join === 'function') return String(m.content.join(' '));
         }

         return JSON.stringify(m).slice(0, 200);
      } catch (e) {
         return '';
      }
   };
   // useChat implementations vary; maintain a local input state fallback
   const [localInput, setLocalInput] = useState('');
   const input = chat.input ?? localInput;
   const setInput = chat.setInput ?? ((v: string) => setLocalInput(v));
   // Send a user message by POSTing to our API and updating local chat state.
   // We avoid calling the SDK helpers directly to keep behavior consistent across SDK versions.
   const sendUserMessage = async (message: string) => {
      if (!message) return;

      const userMsg = { id: String(Date.now()), role: 'user', content: message } as any;

      // Optimistically add the user message to the chat state
      if (typeof chat?.setMessages === 'function') {
         try { chat.setMessages([...(chat.messages || []), userMsg]); } catch (_) { /* ignore */ }
      } else if (typeof chat?.append === 'function') {
         try { await chat.append(userMsg); } catch (_) { /* ignore */ }
      } else {
         // best-effort fallback
         try { chat.messages = [...(chat.messages || []), userMsg]; } catch (_) { /* ignore */ }
      }

      try {
         const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: [{ role: 'user', content: message }] }),
         });

         // Read full response text (non-streaming) and append assistant message if present
         const body = await res.text();
         let text: string | null = null;
         try {
            const j = JSON.parse(body);
            // If the server returned debug info or markers, there's nothing to append
            if (Array.isArray(j.normalized) && j.normalized.length > 0) {
               // nothing
            } else if (typeof j.ok === 'boolean' && j.ok === true) {
               // stream invoked — nothing to append here
            } else if (typeof j.result === 'string') {
               text = j.result;
            } else if (typeof j.text === 'string') {
               text = j.text;
            } else if (typeof j === 'string') {
               text = j as any;
            }
         } catch (_) {
            if (body && body.trim()) text = body;
         }

         if (text) {
            const assistantMsg = { id: String(Date.now() + 1), role: 'assistant', content: text } as any;

            // Merge strategy: ensure the optimistic user message is preserved.
            const current: any[] = Array.isArray(chat?.messages) ? [...chat.messages] : [];
            const hasUser = current.some((m) => m?.id === userMsg.id && m?.role === 'user');
            if (!hasUser) current.push(userMsg);

            // Append assistant message
            current.push(assistantMsg);

            if (typeof chat?.setMessages === 'function') {
               try { chat.setMessages(current); } catch (_) { /* ignore */ }
            } else if (typeof chat?.append === 'function') {
               try { await chat.append(assistantMsg); } catch (_) { /* ignore */ }
            } else {
               try { chat.messages = current; } catch (_) { /* ignore */ }
            }
         }

         return res;
      } catch (err) {
         console.error('sendUserMessage failed', err);
         throw err;
      }
   };
   const isLoading = chat.isLoading ?? false;
   const error = chat.error ?? null;

   const messagesEndRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
   }, [messages]);

   return (
      <div className="w-full flex flex-col bg-[#0f172a]/40 backdrop-blur-md h-full">
         {/* Messages */}
         <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
            {messages.filter((m) => m.role !== 'system').map((m) => (
               <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {m.role === 'assistant' && (
                     <div className="w-7 h-7 rounded-full bg-linear-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-[10px] font-bold mr-2 mt-1 shadow-lg shadow-purple-500/20 shrink-0">
                        AI
                     </div>
                  )}

                  <div className={`max-w-[85%] rounded-2xl p-3 text-sm ${m.role === 'user' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/10' : 'bg-white/5 text-slate-200'}`}>
                     {getMessageText(m)}
                  </div>
               </div>
            ))}

            {/* Debug: show raw messages when there is no assistant reply yet so we can inspect shapes */}
            {messages.length > 0 && !messages.some((x) => x.role === 'assistant') && (
               <div className="p-3 text-xs text-slate-400">
                  <div className="font-mono text-[11px] mb-2">(No assistant reply yet — raw messages for debugging)</div>
                  <pre className="text-xs max-h-40 overflow-auto bg-black/20 p-2 rounded">{JSON.stringify(messages, null, 2)}</pre>
               </div>
            )}

            {isLoading && (
               <div className="flex items-center gap-2 ml-8">
                  <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                  <span className="text-sm text-slate-400">AI is thinking...</span>
               </div>
            )}

            {error && (
               <div className="text-red-400 text-sm p-3 border border-red-500/50 rounded-lg">
                  Error: {String(error?.message ?? error)}
               </div>
            )}

            <div ref={messagesEndRef} />
         </div>

         {/* Input Area */}
         <form onSubmit={async (e) => {
            e.preventDefault();
            const text = String(input || '');
            if (!text.trim()) return;
            try {
               await sendUserMessage(text);
            } catch (err) {
               console.error('chat sendMessage failed', err);
            }
            // clear input both in SDK and local fallback
            try { setInput(''); } catch (_) { setLocalInput(''); }
         }} className="p-4 border-t border-white/5 bg-black/80 backdrop-blur shrink-0">
            <div className="relative group">
               <div className="absolute -inset-0.5 bg-linear-to-r from-indigo-500 to-purple-600 rounded-xl opacity-0 group-hover:opacity-40 transition duration-500 blur-sm" />

               <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask your AI tutor..."
                  className="relative w-full bg-[#0f172a] border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none placeholder:text-slate-500"
                  disabled={isLoading}
               />

               <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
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
