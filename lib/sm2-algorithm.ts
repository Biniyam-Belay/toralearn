/**
 * SM-2 Spaced Repetition Algorithm
 * Based on SuperMemo 2 algorithm
 * 
 * Quality ratings:
 * - 0 (Again): Complete failure, restart card
 * - 3 (Hard): Difficult recall, slightly increase interval  
 * - 4 (Good): Correct recall, normal interval increase
 * - 5 (Easy): Perfect recall, significantly increase interval
 */

export interface SM2Result {
    newEaseFactor: number;
    newInterval: number;
    newRepetitions: number;
    nextReviewDate: Date;
}

export function calculateSM2(
    quality: number, // 0, 3, 4, 5
    easeFactor: number, // Stored as integer (250 = 2.5), pass as decimal (2.5)
    interval: number, // Days
    repetitions: number
): SM2Result {
    // Validate quality
    if (![0, 3, 4, 5].includes(quality)) {
        throw new Error(`Invalid quality: ${quality}. Must be 0, 3, 4, or 5.`);
    }

    // Update Easiness Factor
    // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    let newEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

    // Minimum EF is 1.3
    newEaseFactor = Math.max(1.3, newEaseFactor);

    let newInterval: number;
    let newRepetitions: number;

    if (quality < 3) {
        // Again - reset card
        newInterval = 0;
        newRepetitions = 0;
    } else {
        newRepetitions = repetitions + 1;

        if (newRepetitions === 1) {
            // First successful review
            newInterval = 1; // 1 day
        } else if (newRepetitions === 2) {
            // Second successful review
            newInterval = 6; // 6 days
        } else {
            // Subsequent reviews: interval = previous_interval * EF
            newInterval = Math.round(interval * newEaseFactor);
        }
    }

    // Calculate next review date
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + newInterval);
    nextReviewDate.setHours(0, 0, 0, 0); // Set to beginning of day

    return {
        newEaseFactor,
        newInterval,
        newRepetitions,
        nextReviewDate,
    };
}

/**
 * Helper to convert stored integer ease factor to decimal
 * @param storedEF - Ease factor as integer (250 = 2.5)
 * @returns Ease factor as decimal (2.5)
 */
export function easeFactorToDecimal(storedEF: number): number {
    return storedEF / 100;
}

/**
 * Helper to convert decimal ease factor to storable integer
 * @param decimalEF - Ease factor as decimal (2.5)
 * @returns Ease factor as integer (250)
 */
export function easeFactorToInteger(decimalEF: number): number {
    return Math.round(decimalEF * 100);
}

/**
 * Format interval for display
 * @param nextReviewDate - Date of next review
 * @returns Human-readable string like "in 3 days" or "tomorrow"
 */
export function formatNextReview(nextReviewDate: Date): string {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const next = new Date(nextReviewDate);
    next.setHours(0, 0, 0, 0);

    const diffTime = next.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        const absDays = Math.abs(diffDays);
        return absDays === 1 ? `overdue by 1 day` : `overdue by ${absDays} days`;
    } else if (diffDays === 0) {
        return 'today';
    } else if (diffDays === 1) {
        return 'tomorrow';
    } else if (diffDays < 7) {
        return `in ${diffDays} days`;
    } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return weeks === 1 ? 'in 1 week' : `in ${weeks} weeks`;
    } else if (diffDays < 365) {
        const months = Math.floor(diffDays / 30);
        return months === 1 ? 'in 1 month' : `in ${months} months`;
    } else {
        const years = Math.floor(diffDays / 365);
        return years === 1 ? 'in 1 year' : `in ${years} years`;
    }
}
