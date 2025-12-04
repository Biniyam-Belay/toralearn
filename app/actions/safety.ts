'use server';

import { db } from '@/lib/db';
import { reports } from '@/db/schema';
import { createClient } from '@/lib/supabase/server';

export async function submitReport(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: 'You must be logged in to report content.' };
    }

    const targetId = formData.get('targetId') as string;
    const targetType = formData.get('targetType') as string;
    const reason = formData.get('reason') as string;
    const details = formData.get('details') as string;

    if (!targetId || !targetType || !reason) {
        return { error: 'Missing required fields.' };
    }

    try {
        await db.insert(reports).values({
            reporterId: user.id,
            targetId,
            targetType,
            reason,
            details,
        });

        return { success: true };
    } catch (error) {
        console.error('Failed to submit report:', error);
        return { error: 'Failed to submit report. Please try again.' };
    }
}
