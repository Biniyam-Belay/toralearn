'use server';

import { streamText } from 'ai';
import { aiModel as google } from '@/lib/ai-provider';
import { createStreamableValue } from '@ai-sdk/rsc';

export async function chatWithAI(messages: any[], context: string) {
    const stream = createStreamableValue('');

    (async () => {
        const systemPrompt = `You are a helpful AI tutor assistant helping students understand flashcard concepts.
        
${context ? `Context:\n${context}\n` : ''}

Your role is to:
- Clarify concepts and explain answers in simple terms
- Provide examples to help understanding
- Answer questions about the flashcard content
- Encourage learning with positive reinforcement

Be concise but thorough. Use simple language and break down complex ideas.`;

        const { textStream } = await streamText({
            model: google('gemini-2.0-flash-lite'),
            system: systemPrompt,
            messages: messages.map((m: any) => ({ role: m.role, content: m.content })),
        });

        for await (const delta of textStream) {
            stream.update(delta);
        }

        stream.done();
    })();

    return { text: stream.value };
}
