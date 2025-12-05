'use server';

import { stripe } from '@/lib/stripe';
import { db } from '@/lib/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';

// Helper to get the absolute URL
async function getAbsoluteUrl(path: string) {
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https';
    return `${protocol}://${host}${path}`;
}

export async function createCheckoutSession(userId: string, email: string) {
    console.log('[Stripe] Checkout session creation neutralized.');
    return { url: '#' };
}

export async function createCustomerPortal(userId: string) {
    console.log('[Stripe] Customer portal creation neutralized.');
    return { url: '#' };
}
