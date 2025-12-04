export const BANNED_WORDS = [
    'spam',
    'scam',
    'hate',
    'violence',
    'nsfw',
    // Add more as needed
];

export function checkContent(text: string): { safe: boolean; reason?: string } {
    if (!text) return { safe: true };

    const lowerText = text.toLowerCase();

    for (const word of BANNED_WORDS) {
        if (lowerText.includes(word)) {
            return { safe: false, reason: `Content contains prohibited word: ${word}` };
        }
    }

    return { safe: true };
}
