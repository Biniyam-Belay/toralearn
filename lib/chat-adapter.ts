export type UIMessage = {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  raw?: any;
};

// Extract plain text from many SDK shapes.
export function extractTextFromAny(m: any): string {
  if (m == null) return '';
  if (typeof m === 'string') return m;
  if (typeof m.content === 'string') return m.content;
  if (m.content?.text && typeof m.content.text === 'string') return m.content.text;
  if (typeof m.text === 'string') return m.text;
  if (m?.message && typeof m.message === 'string') return m.message;
  if (Array.isArray(m?.parts)) {
    return m.parts.map((p: any) => (p && (p.text ?? p.content ?? p) ? String(p.text ?? p.content ?? p) : '')).join('');
  }
  if (Array.isArray(m?.content) && m.content.length > 0) {
    const first = m.content[0];
    if (typeof first === 'string') return first;
    if (first?.text) return first.text;
  }
  if (typeof m === 'object') {
    // try to find first string property
    for (const k of Object.keys(m)) {
      try {
        const v = m[k];
        if (typeof v === 'string' && v.trim()) return v;
        if (typeof v === 'object') {
          const s = extractTextFromAny(v);
          if (s) return s;
        }
      } catch (_) {}
    }
  }
  return '';
}

export function normalizeToUIMessage(m: any, fallbackRole: 'user' | 'assistant' | 'system' = 'user'): UIMessage | null {
  if (m == null) return null;
  const content = extractTextFromAny(m);
  if (!content) return null;
  let role: any = m?.role ?? fallbackRole;
  if (!['user', 'assistant', 'system', 'tool'].includes(role)) role = fallbackRole;
  return {
    id: String(m?.id ?? Date.now() + Math.floor(Math.random() * 10000)),
    role,
    content,
    raw: m,
  } as UIMessage;
}

export function normalizeArray(input: any[]): UIMessage[] {
  if (!Array.isArray(input)) return [];
  const out: UIMessage[] = [];
  for (const item of input) {
    const n = normalizeToUIMessage(item);
    if (n) out.push(n);
  }
  return out;
}

export default {
  extractTextFromAny,
  normalizeToUIMessage,
  normalizeArray,
};
