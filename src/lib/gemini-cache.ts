// src/lib/gemini-cache.ts
import { db } from './db';
import { geminiCache } from '../db/schema';
import { eq } from 'drizzle-orm';
import { createHash } from 'crypto';

export async function getOrCreateCache(projectId: string, fileContents: string): Promise<string> {
  const cacheKey = createHash('sha256').update(`${projectId}-${fileContents}`).digest('hex');

  const existingCache = await db.query.geminiCache.findFirst({
    where: eq(geminiCache.cacheKey, cacheKey),
  });

  if (existingCache) {
    return existingCache.cacheName;
  } else {
    const cacheName = `cache-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    await db.insert(geminiCache).values({
      projectId,
      cacheKey,
      cacheName,
      fileContents,
      createdAt: new Date(),
    });
    return cacheName;
  }
}
