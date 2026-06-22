import { google as googleProvider } from '@ai-sdk/google';
import { openai } from '@ai-sdk/openai';
import { anthropic } from '@ai-sdk/anthropic';
import { deepseek } from '@ai-sdk/deepseek';

// Maps deprecated/old Google model IDs to their modern equivalents
const GOOGLE_MODEL_REMAP: Record<string, string> = {
    'gemini-1.5-flash': 'gemini-2.5-flash',
    'gemini-1.5-flash-latest': 'gemini-2.5-flash',
    'gemini-1.5-pro': 'gemini-2.5-pro',
    'gemini-1.5-pro-latest': 'gemini-2.5-pro',
    'models/gemini-pro': 'gemini-2.5-pro',
    'models/gemini-1.5-flash': 'gemini-2.5-flash',
    'gemini-2.0-flash': 'gemini-2.5-flash',
    'gemini-2.0-flash-lite': 'gemini-2.5-flash-lite',
};

/**
 * Standard model — used for chat, QA review, quick tasks.
 * Google: gemini-2.5-flash | OpenAI: gpt-4o-mini | Anthropic: claude-3-5-haiku | DeepSeek: deepseek-chat
 */
export function aiModel(id: string) {
    const provider = process.env.AI_PROVIDER?.toLowerCase() || 'google';

    switch (provider) {
        case 'openai':
            return openai('gpt-4o-mini');
        case 'anthropic':
            return anthropic('claude-3-5-haiku-latest');
        case 'deepseek':
            return deepseek('deepseek-chat');
        case 'google':
        default: {
            const resolvedId = GOOGLE_MODEL_REMAP[id] ?? id;
            return googleProvider(resolvedId);
        }
    }
}

/**
 * Pro model — used for path generation and lesson content generation.
 * Google: gemini-2.5-pro | OpenAI: gpt-4o | Anthropic: claude-opus-4-5 | DeepSeek: deepseek-reasoner
 */
export function aiProModel() {
    const provider = process.env.AI_PROVIDER?.toLowerCase() || 'google';

    switch (provider) {
        case 'openai':
            return openai('gpt-4o');
        case 'anthropic':
            return anthropic('claude-opus-4-5');
        case 'deepseek':
            return deepseek('deepseek-reasoner');
        case 'google':
        default:
            return googleProvider('gemini-2.5-flash');
    }
}
