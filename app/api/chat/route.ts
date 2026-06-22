import { streamText } from 'ai';
import { aiModel as google } from '@/lib/ai-provider';

import { createClient } from '@/lib/supabase/server';

export async function POST(req: Request) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
        }

        const { messages, context } = await req.json();

        console.log('[Chat API] Received request:', { messagesCount: messages.length, hasContext: !!context });

        const systemPrompt = `You are a helpful AI tutor assistant helping students understand flashcard concepts.
        
${context ? `Context:\n${context}\n` : ''}

Your role is to:
- Clarify concepts and explain answers in simple terms
- Provide examples to help understanding
- Answer questions about the flashcard content
- Encourage learning with positive reinforcement

Be concise but thorough. Use simple language and break down complex ideas.`;

        const result = await streamText({
            model: google('gemini-2.0-flash-lite'),
            system: systemPrompt,
            messages: messages.map((m: any) => ({ role: m.role, content: m.content })),
        });

        return result.toTextStreamResponse();
    } catch (error: any) {
        console.error('[Chat API] Error:', error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
