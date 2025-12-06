'use server';

import { createClient } from '@/lib/supabase/server';
import { db } from '@/lib/db';
import { spacedRepetitionItems } from '@/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Get flashcard statistics for the current user
 */
export async function getFlashcardStats() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user ? user.id : 'guest_user';

    // Get all cards for this user
    const allCards = await db.select().from(spacedRepetitionItems)
        .where(eq(spacedRepetitionItems.userId, userId));

    // Calculate totals
    const totalCards = allCards.length;
    const totalReviews = allCards.reduce((sum: number, card) => sum + (card.totalReviews || 0), 0);

    // Response distribution
    const easyCount = allCards.reduce((sum: number, card) => sum + (card.easyCount || 0), 0);
    const goodCount = allCards.reduce((sum: number, card) => sum + (card.goodCount || 0), 0);
    const hardCount = allCards.reduce((sum: number, card) => sum + (card.hardCount || 0), 0);
    const againCount = allCards.reduce((sum: number, card) => sum + (card.againCount || 0), 0);

    // Calculate accuracy based on actual response counts
    // Total responses = sum of all response types
    const totalResponses = easyCount + goodCount + hardCount + againCount;

    // Accuracy = (Good + Easy) / Total Responses
    // Good and Easy are considered successful reviews
    const accuracy = totalResponses > 0
        ? Math.round(((easyCount + goodCount) / totalResponses) * 100)
        : 0;

    // Cards due today
    const now = new Date();
    now.setHours(23, 59, 59, 999); // End of today
    const dueToday = allCards.filter(card =>
        new Date(card.nextReviewAt) <= now
    ).length;

    // Mastery levels
    const newCards = allCards.filter(card => (card.repetitions || 0) === 0).length;
    const learningCards = allCards.filter(card =>
        (card.repetitions || 0) > 0 && (card.repetitions || 0) < 3
    ).length;
    const masteredCards = allCards.filter(card => (card.repetitions || 0) >= 3).length;

    return {
        totalCards,
        totalReviews,
        accuracy,
        dueToday,
        responseDistribution: {
            easy: easyCount,
            good: goodCount,
            hard: hardCount,
            again: againCount,
        },
        mastery: {
            new: newCards,
            learning: learningCards,
            mastered: masteredCards,
        }
    };
}
