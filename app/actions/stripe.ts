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

export async function createCheckoutSession(userId: number, email: string) {
    const settingsUrl = await getAbsoluteUrl('/dashboard');

    const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
    });

    if (!user) {
        throw new Error('User not found');
    }

    if (user.stripeCustomerId && user.stripeSubscriptionId) {
        // Already has a subscription, redirect to billing portal
        return createCustomerPortal(userId);
    }

    const stripeSession = await stripe.checkout.sessions.create({
        success_url: settingsUrl,
        cancel_url: settingsUrl,
        payment_method_types: ['card'],
        mode: 'subscription',
        billing_address_collection: 'auto',
        customer_email: email,
        line_items: [
            {
                price_data: {
                    currency: 'USD',
                    product_data: {
                        name: 'Toralearn Pro',
                        description: 'Unlock unlimited AI generations and premium content.',
                    },
                    unit_amount: 2000, // $20.00
                    recurring: {
                        interval: 'month',
                    },
                },
                quantity: 1,
            },
        ],
        metadata: {
            userId: userId.toString(),
        },
    });

    return { url: stripeSession.url };
}

export async function createCustomerPortal(userId: number) {
    const settingsUrl = await getAbsoluteUrl('/dashboard');

    const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
    });

    if (!user || !user.stripeCustomerId) {
        throw new Error('User or Stripe customer not found');
    }

    const stripeSession = await stripe.billingPortal.sessions.create({
        customer: user.stripeCustomerId,
        return_url: settingsUrl,
    });

    return { url: stripeSession.url };
}
