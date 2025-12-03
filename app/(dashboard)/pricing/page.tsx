'use client';

import { useState } from 'react';
import { createCheckoutSession } from '@/app/actions/stripe';
import { Check } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PricingPage() {
    const [loading, setLoading] = useState(false);

    const handleUpgrade = async () => {
        setLoading(true);
        try {
            // TODO: Get actual user ID from context or auth
            // For now, we'll assume a placeholder or fetch it
            // This part needs to be connected to the real auth user
            const userId = 1; // REPLACE WITH REAL USER ID
            const email = 'user@example.com'; // REPLACE WITH REAL EMAIL

            const { url } = await createCheckoutSession(userId, email);
            if (url) {
                window.location.href = url;
            }
        } catch (error) {
            console.error('Error creating checkout session:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-20 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
            <div className="text-center max-w-3xl mx-auto mb-16">
                <h2 className="text-base font-semibold text-indigo-600 dark:text-indigo-400 tracking-wide uppercase">Pricing</h2>
                <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Invest in your future
                </p>
                <p className="mt-4 max-w-2xl text-xl text-slate-500 dark:text-slate-400 mx-auto">
                    Choose the plan that fits your learning pace.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 max-w-5xl w-full">
                {/* Free Tier */}
                <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-8 flex flex-col"
                >
                    <div className="mb-4">
                        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                            Free
                        </span>
                    </div>
                    <h3 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">$0<span className="text-lg font-normal text-slate-500">/mo</span></h3>
                    <p className="text-slate-500 dark:text-slate-400 mb-6">Perfect for getting started.</p>
                    <ul className="space-y-4 mb-8 flex-1">
                        {['3 AI Projects per month', 'Basic Curriculum Generation', 'Community Support'].map((feature) => (
                            <li key={feature} className="flex items-start">
                                <Check className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                                <span className="text-slate-600 dark:text-slate-300">{feature}</span>
                            </li>
                        ))}
                    </ul>
                    <button className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-medium rounded-lg transition-colors">
                        Current Plan
                    </button>
                </motion.div>

                {/* Pro Tier */}
                <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-slate-900 dark:bg-black rounded-2xl shadow-2xl border border-indigo-500/30 p-8 flex flex-col relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                        POPULAR
                    </div>
                    <div className="mb-4">
                        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-indigo-500/10 text-indigo-400">
                            Pro
                        </span>
                    </div>
                    <h3 className="text-4xl font-bold text-white mb-2">$0<span className="text-lg font-normal text-slate-400">/mo</span></h3>
                    <p className="text-slate-400 mb-6">Free during Beta.</p>
                    <ul className="space-y-4 mb-8 flex-1">
                        {['Unlimited AI Projects', 'Advanced Curriculum (Deep Dive)', 'Priority Support', 'Verified Certificates'].map((feature) => (
                            <li key={feature} className="flex items-start">
                                <Check className="h-5 w-5 text-indigo-400 mr-2 flex-shrink-0" />
                                <span className="text-slate-300">{feature}</span>
                            </li>
                        ))}
                    </ul>
                    <button
                        onClick={() => alert("You've been upgraded to Pro for free during the Beta!")}
                        disabled={false}
                        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors shadow-lg shadow-indigo-500/25"
                    >
                        Join Pro (Free Beta)
                    </button>
                </motion.div>
            </div>
        </div>
    );
}
