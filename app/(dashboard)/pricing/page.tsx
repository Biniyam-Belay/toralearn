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
        <div className="min-h-screen bg-[var(--background)] flex flex-col font-sans selection:bg-[#CCFF00]/40 selection:text-[#111]">
            <Navbar />

            <main className="flex-1 pt-32 pb-20 px-4 sm:px-6 lg:px-8">
                {/* Hero Section */}
                <div className="text-center max-w-4xl mx-auto mb-20 relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#CCFF00]/20 blur-[120px] rounded-full pointer-events-none"></div>
                    <h2 className="text-[#111]/40 font-bold tracking-widest uppercase mb-4 text-[11px]">Unlock Your Potential</h2>
                    <h1 className="text-5xl md:text-7xl font-extrabold text-[#111] mb-6 tracking-tight relative z-10 leading-[1.05]">
                        Invest in your <span className="bg-[#CCFF00] px-2 leading-none inline-block">Future</span>
                    </h1>
                    <p className="mt-6 max-w-2xl text-[16px] md:text-xl text-[#111]/70 mx-auto relative z-10 leading-relaxed font-medium">
                        Supercharge your learning with AI-driven personalized curriculums. Choose the plan that fits your ambition.
                    </p>
                </div>

                {/* Pricing Cards */}
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 max-w-5xl mx-auto mb-32 relative z-10">
                    {/* Free Tier */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        className="bg-white rounded-[2rem] border border-black/[0.04] p-10 flex flex-col relative overflow-hidden group hover:border-black/[0.1] transition-colors shadow-xl shadow-black/5"
                    >
                        <div className="mb-8">
                            <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[11px] font-bold bg-black/[0.02] text-[#111]/60 border border-black/[0.04] uppercase tracking-widest">
                                Starter
                            </span>
                        </div>
                        <div className="flex items-baseline mb-2">
                            <span className="text-5xl font-bold text-[#111] tracking-tight">$0</span>
                            <span className="text-xl text-[#111]/40 ml-2 font-medium">/mo</span>
                        </div>
                        <p className="text-[#111]/60 mb-10 text-[15px] font-medium">Perfect for exploring the basics.</p>

                        <div className="flex-1">
                            <ul className="space-y-5 mb-10">
                                {['3 AI Projects per month', 'Basic Curriculum Generation', 'Community Support', 'Standard Response Time'].map((feature) => (
                                    <li key={feature} className="flex items-start">
                                        <div className="p-1 rounded-full bg-black/[0.04] mr-4 mt-0.5">
                                            <Check className="h-4 w-4 text-[#111]" />
                                        </div>
                                        <span className="text-[#111]/70 font-medium">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <button className="w-full py-4 px-6 bg-white hover:bg-black/[0.02] text-[#111] font-bold rounded-full transition-all border border-black/[0.08] hover:border-black/[0.15] text-[14px]">
                            Current Plan
                        </button>
                    </motion.div>

                    {/* Pro Tier */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        className="bg-[#111] rounded-[2rem] border-2 border-[#111] p-10 flex flex-col relative overflow-hidden shadow-2xl shadow-black/20"
                    >
                        <div className="absolute top-0 right-0 bg-[#CCFF00] text-[#111] text-[10px] font-bold px-4 py-2 rounded-bl-2xl uppercase tracking-widest">
                            Most Popular
                        </div>
                        <div className="mb-8">
                            <span className="inline-flex items-center px-4 py-1.5 rounded-full text-[11px] font-bold bg-white/10 text-white border border-white/10 uppercase tracking-widest">
                                Pro
                            </span>
                        </div>
                        <div className="flex items-baseline mb-2">
                            <span className="text-5xl font-bold text-white tracking-tight">$0</span>
                            <span className="text-xl text-white/40 ml-2 font-medium">/mo</span>
                        </div>
                        <p className="text-white/60 mb-10 text-[15px] font-medium">Free during Beta period.</p>

                        <div className="flex-1">
                            <ul className="space-y-5 mb-10">
                                {['Unlimited AI Projects', 'Deep Dive Curriculums', 'Priority Support', 'Verified Certificates', 'Early Access to Features'].map((feature) => (
                                    <li key={feature} className="flex items-start">
                                        <div className="p-1 rounded-full bg-[#CCFF00]/20 mr-4 mt-0.5">
                                            <Check className="h-4 w-4 text-[#CCFF00]" />
                                        </div>
                                        <span className="text-white font-medium">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <button
                            onClick={handleUpgrade}
                            disabled={loading}
                            className="w-full py-4 px-6 bg-[#CCFF00] hover:bg-white text-[#111] font-bold rounded-full transition-all shadow-xl shadow-[#CCFF00]/20 transform active:scale-[0.98] text-[14px]"
                        >
                            {loading ? 'Processing...' : 'Join Pro (Free Beta)'}
                        </button>
                    </motion.div>
                </div>

                {/* Marketing Section */}
                <div className="max-w-7xl mx-auto mb-20">
                    <div className="text-center mb-16">
                        <h3 className="text-3xl md:text-4xl font-bold text-[#111] mb-4 tracking-tight">Why Go Pro?</h3>
                        <p className="text-[#111]/60 max-w-2xl mx-auto font-medium">Unlock the tools you need to master any subject faster and more effectively.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-white p-10 rounded-[2rem] border border-black/[0.04] shadow-xl shadow-black/5 hover:border-black/[0.1] transition-colors group">
                            <div className="w-16 h-16 rounded-[1rem] bg-black/[0.02] border border-black/[0.04] flex items-center justify-center mb-8 group-hover:bg-[#CCFF00] group-hover:border-[#CCFF00] transition-colors duration-300">
                                <Infinity className="w-7 h-7 text-[#111]" />
                            </div>
                            <h4 className="text-xl font-bold text-[#111] mb-4 tracking-tight">Unlimited Learning</h4>
                            <p className="text-[#111]/60 leading-relaxed font-medium">
                                Create as many projects as you want. No limits on your curiosity or your potential.
                            </p>
                        </div>

                        <div className="bg-white p-10 rounded-[2rem] border border-black/[0.04] shadow-xl shadow-black/5 hover:border-black/[0.1] transition-colors group">
                            <div className="w-16 h-16 rounded-[1rem] bg-black/[0.02] border border-black/[0.04] flex items-center justify-center mb-8 group-hover:bg-[#CCFF00] group-hover:border-[#CCFF00] transition-colors duration-300">
                                <Rocket className="w-7 h-7 text-[#111]" />
                            </div>
                            <h4 className="text-xl font-bold text-[#111] mb-4 tracking-tight">Deep Dive Mode</h4>
                            <p className="text-[#111]/60 leading-relaxed font-medium">
                                Access advanced curriculum generation that goes deeper into complex topics and nuances.
                            </p>
                        </div>

                        <div className="bg-white p-10 rounded-[2rem] border border-black/[0.04] shadow-xl shadow-black/5 hover:border-black/[0.1] transition-colors group">
                            <div className="w-16 h-16 rounded-[1rem] bg-black/[0.02] border border-black/[0.04] flex items-center justify-center mb-8 group-hover:bg-[#CCFF00] group-hover:border-[#CCFF00] transition-colors duration-300">
                                <Shield className="w-7 h-7 text-[#111]" />
                            </div>
                            <h4 className="text-xl font-bold text-[#111] mb-4 tracking-tight">Priority Access</h4>
                            <p className="text-[#111]/60 leading-relaxed font-medium">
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
