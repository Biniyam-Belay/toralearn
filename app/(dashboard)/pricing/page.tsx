'use client';

import { useState } from 'react';
import { createCheckoutSession } from '@/app/actions/stripe';
import { Check, Zap, Infinity, Shield, Rocket, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function PricingPage() {
    const [loading, setLoading] = useState(false);

    const handleUpgrade = async () => {
        setLoading(true);
        try {
            // TODO: Get actual user ID from context or auth
            const userId = 'user_placeholder'; // Replace with real ID
            const email = 'user@example.com'; // Replace with real email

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
        <div className="min-h-screen bg-[#050505] flex flex-col font-sans selection:bg-[#FF4D29]/30">
            <Navbar />

            <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8">
                {/* Hero Section */}
                <div className="text-center max-w-4xl mx-auto mb-20 relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#FF4D29]/20 blur-[120px] rounded-full pointer-events-none"></div>
                    <h2 className="text-[#FF4D29] font-bold tracking-wider uppercase mb-4 text-sm md:text-base">Unlock Your Potential</h2>
                    <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 tracking-tight relative z-10">
                        Invest in your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF4D29] to-[#FF8066]">Future</span>
                    </h1>
                    <p className="mt-6 max-w-2xl text-xl text-gray-400 mx-auto relative z-10 leading-relaxed">
                        Supercharge your learning with AI-driven personalized curriculums. Choose the plan that fits your ambition.
                    </p>
                </div>

                {/* Pricing Cards */}
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 max-w-5xl mx-auto mb-32 relative z-10">
                    {/* Free Tier */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        className="bg-[#111] rounded-3xl border border-white/5 p-8 flex flex-col relative overflow-hidden group hover:border-white/10 transition-colors"
                    >
                        <div className="mb-6">
                            <span className="inline-flex items-center px-4 py-1 rounded-full text-sm font-medium bg-white/5 text-gray-300 border border-white/5">
                                Starter
                            </span>
                        </div>
                        <div className="flex items-baseline mb-2">
                            <span className="text-5xl font-bold text-white tracking-tight">$0</span>
                            <span className="text-xl text-gray-500 ml-2">/mo</span>
                        </div>
                        <p className="text-gray-400 mb-8 text-lg">Perfect for exploring the basics.</p>

                        <div className="flex-1">
                            <ul className="space-y-4 mb-8">
                                {['3 AI Projects per month', 'Basic Curriculum Generation', 'Community Support', 'Standard Response Time'].map((feature) => (
                                    <li key={feature} className="flex items-start">
                                        <div className="p-1 rounded-full bg-white/5 mr-3">
                                            <Check className="h-4 w-4 text-gray-300" />
                                        </div>
                                        <span className="text-gray-300">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <button className="w-full py-4 px-6 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all border border-white/5 hover:border-white/10">
                            Current Plan
                        </button>
                    </motion.div>

                    {/* Pro Tier */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        className="bg-[#111] rounded-3xl border-2 border-[#FF4D29] p-8 flex flex-col relative overflow-hidden shadow-2xl shadow-[#FF4D29]/20"
                    >
                        <div className="absolute top-0 right-0 bg-[#FF4D29] text-white text-xs font-bold px-4 py-1.5 rounded-bl-xl uppercase tracking-wider">
                            Most Popular
                        </div>
                        <div className="mb-6">
                            <span className="inline-flex items-center px-4 py-1 rounded-full text-sm font-medium bg-[#FF4D29]/10 text-[#FF4D29] border border-[#FF4D29]/20">
                                Pro
                            </span>
                        </div>
                        <div className="flex items-baseline mb-2">
                            <span className="text-5xl font-bold text-white tracking-tight">$0</span>
                            <span className="text-xl text-gray-500 ml-2">/mo</span>
                        </div>
                        <p className="text-gray-400 mb-8 text-lg">Free during Beta period.</p>

                        <div className="flex-1">
                            <ul className="space-y-4 mb-8">
                                {['Unlimited AI Projects', 'Deep Dive Curriculums', 'Priority Support', 'Verified Certificates', 'Early Access to Features'].map((feature) => (
                                    <li key={feature} className="flex items-start">
                                        <div className="p-1 rounded-full bg-[#FF4D29]/20 mr-3">
                                            <Check className="h-4 w-4 text-[#FF4D29]" />
                                        </div>
                                        <span className="text-white font-medium">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <button
                            onClick={handleUpgrade}
                            disabled={loading}
                            className="w-full py-4 px-6 bg-gradient-to-r from-[#FF4D29] to-[#FF8066] hover:from-[#FF3D19] hover:to-[#FF7056] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#FF4D29]/25 transform active:scale-[0.98]"
                        >
                            {loading ? 'Processing...' : 'Join Pro (Free Beta)'}
                        </button>
                    </motion.div>
                </div>

                {/* Marketing Section */}
                <div className="max-w-7xl mx-auto mb-20">
                    <div className="text-center mb-16">
                        <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">Why Go Pro?</h3>
                        <p className="text-gray-400 max-w-2xl mx-auto">Unlock the tools you need to master any subject faster and more effectively.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-[#111] p-8 rounded-2xl border border-white/5 hover:border-[#FF4D29]/30 transition-colors group">
                            <div className="w-14 h-14 rounded-2xl bg-[#FF4D29]/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                <Infinity className="w-7 h-7 text-[#FF4D29]" />
                            </div>
                            <h4 className="text-xl font-bold text-white mb-3">Unlimited Learning</h4>
                            <p className="text-gray-400 leading-relaxed">
                                Create as many projects as you want. No limits on your curiosity or your potential.
                            </p>
                        </div>

                        <div className="bg-[#111] p-8 rounded-2xl border border-white/5 hover:border-[#FF4D29]/30 transition-colors group">
                            <div className="w-14 h-14 rounded-2xl bg-[#FF4D29]/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                <Rocket className="w-7 h-7 text-[#FF4D29]" />
                            </div>
                            <h4 className="text-xl font-bold text-white mb-3">Deep Dive Mode</h4>
                            <p className="text-gray-400 leading-relaxed">
                                Access advanced curriculum generation that goes deeper into complex topics and nuances.
                            </p>
                        </div>

                        <div className="bg-[#111] p-8 rounded-2xl border border-white/5 hover:border-[#FF4D29]/30 transition-colors group">
                            <div className="w-14 h-14 rounded-2xl bg-[#FF4D29]/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                <Shield className="w-7 h-7 text-[#FF4D29]" />
                            </div>
                            <h4 className="text-xl font-bold text-white mb-3">Priority Access</h4>
                            <p className="text-gray-400 leading-relaxed">
                                Be the first to try new AI models and features. Get priority support whenever you need it.
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
