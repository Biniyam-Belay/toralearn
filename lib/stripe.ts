import Stripe from 'stripe';

// Neutralized Stripe for development/demo purposes
export const stripe = {
    checkout: {
        sessions: {
            create: async () => ({ url: '#' }),
        }
    },
    billingPortal: {
        sessions: {
            create: async () => ({ url: '#' }),
        }
    }
} as any as Stripe;
