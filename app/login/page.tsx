'use client'

import { useState } from 'react'
import { login, signup } from './actions'
import { Sparkles, ArrowRight, Loader2, Code2, Terminal, Cpu } from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false)
    const [isLogin, setIsLogin] = useState(true)
    const [error, setError] = useState<string | null>(null)

    async function handleSubmit(formData: FormData) {
        setIsLoading(true)
        setError(null)

        const action = isLogin ? login : signup
        const result = await action(formData)

        if (result?.error) {
            setError(result.error)
            setIsLoading(false)
        }
        // If successful, the action will redirect
    }

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[var(--background)] text-[#111] font-sans selection:bg-[#CCFF00]/40 selection:text-[#111]">
            {/* Left Column - Form */}
            <div className="flex flex-col justify-center items-center p-8 sm:p-12 lg:p-24 relative overflow-hidden bg-white border-r border-black/[0.04]">
                <div className="w-full max-w-sm z-10">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3 mb-16 group w-fit">
                        <div className="w-10 h-10 bg-[#111] rounded-[10px] flex items-center justify-center group-hover:bg-[#CCFF00] group-hover:text-[#111] transition-colors shadow-lg shadow-black/5">
                            <span className="text-white group-hover:text-[#111] font-bold text-xl">T</span>
                        </div>
                        <span className="font-bold text-2xl tracking-tight text-[#111]">
                            ToraLearn
                        </span>
                    </Link>

                    <div className="mb-10">
                        <h1 className="text-4xl font-bold tracking-tight text-[#111] mb-3 leading-[1.1]">
                            {isLogin ? 'Welcome back' : 'Create an account'}
                        </h1>
                        <p className="text-[#111]/60 font-medium">
                            {isLogin
                                ? 'Enter your credentials to access your workspace.'
                                : 'Start your learning journey today.'}
                        </p>
                    </div>

                    <form action={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-bold uppercase tracking-widest text-[#111]/50" htmlFor="email">
                                Email
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                placeholder="you@example.com"
                                className="w-full px-4 py-3.5 bg-[var(--background)] border border-black/[0.06] rounded-xl focus:outline-none focus:border-[#111]/20 transition-all text-[14px] text-[#111] placeholder:text-[#111]/30 font-medium shadow-inner shadow-black/[0.01]"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[11px] font-bold uppercase tracking-widest text-[#111]/50" htmlFor="password">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                placeholder="••••••••"
                                className="w-full px-4 py-3.5 bg-[var(--background)] border border-black/[0.06] rounded-xl focus:outline-none focus:border-[#111]/20 transition-all text-[14px] text-[#111] placeholder:text-[#111]/30 font-medium shadow-inner shadow-black/[0.01]"
                            />
                        </div>

                        {error && (
                            <div className="p-4 rounded-xl bg-rose-50 text-rose-600 text-sm font-bold border border-rose-100 flex items-center gap-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex items-center justify-center gap-2 bg-[#CCFF00] text-[#111] hover:bg-[#111] hover:text-[#CCFF00] font-bold py-4 rounded-full transition-all shadow-xl shadow-[#CCFF00]/20 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-6 cursor-pointer"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>{isLogin ? 'Logging in...' : 'Signing up...'}</span>
                                </>
                            ) : (
                                <>
                                    {isLogin ? 'Sign In' : 'Sign Up'}
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 flex items-center gap-4">
                        <div className="h-px flex-1 bg-black/[0.04]" />
                        <span className="text-[10px] text-[#111]/40 font-bold uppercase tracking-widest">OR</span>
                        <div className="h-px flex-1 bg-black/[0.04]" />
                    </div>

                    <div className="mt-8 text-center">
                        <button
                            onClick={() => {
                                setIsLogin(!isLogin)
                                setError(null)
                            }}
                            className="text-[14px] text-[#111]/60 hover:text-[#111] font-bold transition-colors underline decoration-2 decoration-transparent hover:decoration-black/[0.1] underline-offset-4"
                        >
                            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                        </button>
                    </div>
                </div>

                {/* Subtle Grid Background for Left Column */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none opacity-50" />
            </div>

            {/* Right Column - Visuals */}
            <div className="hidden lg:flex relative bg-[var(--background)] flex-col justify-center items-center p-12 overflow-hidden">
                {/* Abstract Code Background */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                    <div className="absolute top-0 right-0 p-12 font-mono text-xs text-[#111] leading-relaxed select-none">
                        {`function learn() {
  while(alive) {
    eat();
    sleep();
    code();
    repeat();
  }
}`}
                    </div>
                    <div className="absolute bottom-0 left-0 p-12 font-mono text-xs text-[#111] leading-relaxed select-none">
                        {`const future = await build(dreams);
if (future.isSuccess) {
  celebrate();
} else {
  debug();
}`}
                    </div>
                </div>

                {/* Gradient Orbs */}
                <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-white rounded-full blur-[128px] opacity-60 pointer-events-none" />
                <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-[#CCFF00]/10 rounded-full blur-[128px] pointer-events-none" />

                {/* Content Card */}
                <div className="relative z-10 max-w-md bg-white p-10 rounded-[2rem] border border-black/[0.04] shadow-2xl shadow-black/[0.02]">
                    <div className="w-16 h-16 bg-[#111] rounded-[1rem] flex items-center justify-center mb-10 shadow-xl shadow-black/5">
                        <Terminal size={32} className="text-[#CCFF00]" />
                    </div>

                    <blockquote className="text-4xl font-bold text-[#111] leading-[1.1] tracking-tight mb-8">
                        "Talk is cheap. Show me the code."
                    </blockquote>

                    <div className="flex items-center gap-4 pt-8 border-t border-black/[0.04]">
                        <div className="w-12 h-12 rounded-full bg-black/[0.03] flex items-center justify-center">
                            <span className="font-bold text-[#111] tracking-tighter">LT</span>
                        </div>
                        <div>
                            <div className="font-bold text-[#111] text-[15px]">Linus Torvalds</div>
                            <div className="text-[12px] font-medium text-[#111]/50 mt-0.5">Creator of Linux</div>
                        </div>
                    </div>
                </div>

                {/* Floating Icons */}
                <motion.div
                    animate={{ y: [0, -20, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-32 left-32 text-black/[0.03]"
                >
                    <Code2 size={64} />
                </motion.div>
                <motion.div
                    animate={{ y: [0, 20, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="absolute bottom-32 right-32 text-black/[0.03]"
                >
                    <Cpu size={64} />
                </motion.div>
            </div>
        </div>
    )
}
