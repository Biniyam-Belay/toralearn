'use server';
import { db } from '@/lib/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function upgradeSubscription() {
  // In a real app, this would redirect to Stripe Checkout
  // For prototype, we just update the DB
  
  // Ensure user exists first (since we might be lazy creating them)
  const userId = 'guest_user'; // Hardcoded for prototype; in production, use actual user ID

  // Upsert user and set tier to 'pro'
  await db.insert(users).values({
    clerkId: userId,
    email: 'guest@example.com', // Placeholder email
    tier: 'pro',
  }).onConflictDoUpdate({
    target: users.clerkId,
    set: { tier: 'pro' },
  });

  revalidatePath('/pricing'); // Revalidate the pricing page
  revalidatePath('/'); // Revalidate potentially other pages showing user tier

  return { success: true, message: "Subscription upgraded to Pro!" };
}

export async function downgradeSubscription() {
    const userId = 'guest_user'; 

    await db.insert(users).values({
      clerkId: userId,
      email: 'guest@example.com',
      tier: 'free',
    }).onConflictDoUpdate({
      target: users.clerkId,
      set: { tier: 'free' },
    });
  
    revalidatePath('/pricing');
    revalidatePath('/');
  
    return { success: true, message: "Subscription downgraded to Free." };
}
