import { streamText } from 'ai';
import { google } from '@ai-sdk/google';
import { type ModelMessage } from 'ai';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  console.log('[API /api/chat] Request received');
  const url = new URL(req.url);
  const debugMode = url.searchParams.get('debug') === 'true';
  let rawBody: any = null;
  try {
    rawBody = await req.json();
  } catch (err) {
    console.error('[API /api/chat] Failed to parse JSON body:', err);
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), { status: 400 });
  }

  // Prefer an explicit messages array if present; otherwise we'll try to normalize other shapes.
  const rawMessages: any[] = rawBody?.messages ?? [];

  console.log('[API /api/chat] Raw body:', JSON.stringify(rawBody));

  // Normalize incoming message shapes from different clients/SDK versions.
  const normalize = (m: any): ModelMessage | null => {
    if (!m) return null;

    // Extract content from several possible fields/shapes
    let content: string | null = null;
    if (typeof m === 'string') content = m;
    else if (typeof m.content === 'string') content = m.content;
    else if (typeof m.text === 'string') content = m.text;
    else if (m?.content?.text && typeof m.content.text === 'string') content = m.content.text;
    else if (m?.message && typeof m.message === 'string') content = m.message;
    else if (m?.input && typeof m.input === 'string') content = m.input;
    // Handle SDK shapes that put text into parts arrays: { parts: [{ type: 'text', text: '...' }] }
    else if (Array.isArray(m?.parts)) {
      const texts = m.parts.map((p: any) => (p && typeof p.text === 'string' ? p.text : (typeof p === 'string' ? p : null))).filter(Boolean);
      if (texts.length) content = texts.join(' ');
    }

    // If content is an array or object (common in some SDKs), try to extract text
    if (!content) {
      if (Array.isArray(m.content) && m.content.length > 0) {
        // try first element
        const first = m.content[0];
        if (typeof first === 'string') content = first;
        else if (first?.text && typeof first.text === 'string') content = first.text;
      } else if (typeof m.content === 'object' && m.content !== null) {
        // nested text
        if (typeof m.content.text === 'string') content = m.content.text;
      }
    }

    if (!content) return null;

    let role = (typeof m.role === 'string' ? m.role : undefined) as any;
    if (!role) {
      // try heuristic: if the message originated from client-side, assume 'user'
      role = 'user';
    }

    if (!['user', 'assistant', 'system', 'tool'].includes(role)) {
      role = 'user';
    }

    return { role, content } as ModelMessage;
  };

  let modelMessages = Array.isArray(rawMessages)
    ? rawMessages.map(normalize).filter(Boolean) as ModelMessage[]
    : [];

  // Log the normalized messages for debugging so we can see exact shapes
  try {
    console.log('[API /api/chat] Normalized messages:', JSON.stringify(modelMessages));
  } catch (_) {
    console.log('[API /api/chat] Normalized messages: (could not stringify)');
  }
  // Note: debugMode response moved to after we attempt all normalization paths

  // If no messages array or it was empty, accept single message fields like `message`, `input`, or `text`.
  if (modelMessages.length === 0) {
    const single =
      typeof rawBody?.message === 'string'
        ? rawBody.message
        : typeof rawBody?.input === 'string'
        ? rawBody.input
        : typeof rawBody?.text === 'string'
        ? rawBody.text
        : typeof rawBody === 'string'
        ? rawBody
        : null;

    if (single) {
      modelMessages = [{ role: 'user', content: single }];
      console.log('[API /api/chat] Normalized single-field message into messages array.');
    }
  }

  // If still empty, but the top-level body contains `parts` (some SDKs send a single message as top-level parts), extract it.
  if (modelMessages.length === 0 && Array.isArray(rawBody?.parts)) {
    const texts = rawBody.parts.map((p: any) => (p && typeof p.text === 'string' ? p.text : (typeof p === 'string' ? p : null))).filter(Boolean);
    if (texts.length) {
      modelMessages = [{ role: rawBody?.role ?? 'user', content: texts.join(' ') }];
      console.log('[API /api/chat] Normalized top-level parts into message:', texts.join(' '));
    }
  }

  // As a last resort, attempt to find any nested string inside the payload
  // (covers SDK shapes we didn't explicitly handle). Limits depth/size to avoid OOM.
  const extractFirstString = (obj: any, depth = 0): string | null => {
    if (depth > 6 || obj == null) return null;
    if (typeof obj === 'string' && obj.trim().length > 0 && obj.length < 2000) return obj;
    if (typeof obj === 'number' || typeof obj === 'boolean') return null;
    if (Array.isArray(obj)) {
      for (const el of obj) {
        const s = extractFirstString(el, depth + 1);
        if (s) return s;
      }
    } else if (typeof obj === 'object') {
      for (const k of Object.keys(obj)) {
        try {
          const s = extractFirstString(obj[k], depth + 1);
          if (s) return s;
        } catch (_) {
          // ignore
        }
      }
    }
    return null;
  };

  if (modelMessages.length === 0) {
    const found = extractFirstString(rawBody) || extractFirstString(rawMessages);
    if (found) {
      modelMessages = [{ role: 'user', content: found }];
      console.log('[API /api/chat] Extracted nested string and normalized to message:', found.slice(0, 200));
    }
  }
  
  console.log(`[API /api/chat] Processing ${modelMessages.length} valid messages.`);

  // If debug mode is enabled, return the normalized messages as JSON instead of streaming
  if (debugMode) {
    return new Response(JSON.stringify({ normalized: modelMessages }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }

  if (modelMessages.length === 0) {
    console.warn('[API /api/chat] No valid messages to send to model.');
    return new Response(JSON.stringify({ error: 'No valid messages provided' }), { status: 400 });
  }

  try {
    console.log('[API /api/chat] Env keys present:', {
      GOOGLE_GENERATIVE_AI_API_KEY: !!process.env.GOOGLE_GENERATIVE_AI_API_KEY,
      GOOGLE_API_KEY: !!process.env.GOOGLE_API_KEY,
    });

    const result = await streamText({
      model: google('gemini-2.0-flash'),
      messages: modelMessages,
    });

    // Log some info about the returned stream result to help debugging
    try {
      const info: any = {};
      if (result && typeof result === 'object') {
        info.keys = Object.keys(result as any);
        // include whether the helper exposes helper methods we expect
        info.hasToTextStreamResponse = typeof (result as any).toTextStreamResponse === 'function';
      }
      console.log('[API /api/chat] streamText returned info:', info);
    } catch (e) {
      console.log('[API /api/chat] Could not inspect streamText result:', String(e));
    }

    if (debugMode) {
      // In debug mode return a JSON marker instead of the streaming response so the UI/dev can inspect behaviour
      return new Response(JSON.stringify({ ok: true, note: 'stream invoked (debugMode)', debugMessages: modelMessages }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // Return a streaming text response compatible with the client
    return result.toTextStreamResponse();
  } catch (error) {
    console.error('[API /api/chat] Error during AI stream:', error);
    // Include stack in development to help debugging (don't leak in production)
    const devDetail = (error instanceof Error && error.stack) ? error.stack : String(error);
    return new Response(JSON.stringify({ error: 'Failed to process chat.', detail: devDetail }), { status: 500 });
  }
}
