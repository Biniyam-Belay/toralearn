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
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#050505] text-white">
            {/* Left Column - Form */}
            <div className="flex flex-col justify-center items-center p-8 sm:p-12 lg:p-24 relative overflow-hidden">
                <div className="w-full max-w-sm z-10">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 mb-12 group w-fit">
                        <div className="w-10 h-10 bg-[#FF4D29] rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-[#FF4D29]/20">
                            <span className="text-white font-bold text-xl">T</span>
                        </div>
                        <span className="font-bold text-xl tracking-tight text-white">
                            ToraLearn
                        </span>
                    </Link>

                    <div className="mb-8">
                        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
                            {isLogin ? 'Welcome back' : 'Create an account'}
                        </h1>
                        <p className="text-white/60">
                            {isLogin
                                ? 'Enter your credentials to access your workspace.'
                                : 'Start your learning journey today.'}
                        </p>
                    </div>

                    <form action={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-white/40" htmlFor="email">
                                Email
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                placeholder="you@example.com"
                                className="w-full px-4 py-3 bg-[#111] border border-white/10 rounded-xl focus:outline-none focus:border-[#FF4D29] focus:ring-1 focus:ring-[#FF4D29] transition-all text-sm text-white placeholder:text-white/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-white/40" htmlFor="password">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                placeholder="••••••••"
                                className="w-full px-4 py-3 bg-[#111] border border-white/10 rounded-xl focus:outline-none focus:border-[#FF4D29] focus:ring-1 focus:ring-[#FF4D29] transition-all text-sm text-white placeholder:text-white/20"
                            />
                        </div>

                        {error && (
                            <div className="p-4 rounded-xl bg-red-500/10 text-red-400 text-sm font-medium border border-red-500/20 flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex items-center justify-center gap-2 bg-[#FF4D29] hover:bg-[#FF4D29]/90 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-[#FF4D29]/20 hover:shadow-[#FF4D29]/40 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed mt-4 cursor-pointer"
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

                    <div className="mt-8 flex items-center gap-4">
                        <div className="h-px flex-1 bg-white/10" />
                        <span className="text-xs text-white/40 font-medium uppercase">OR</span>
                        <div className="h-px flex-1 bg-white/10" />
                    </div>

                    <div className="mt-8 text-center">
                        <button
                            onClick={() => {
                                setIsLogin(!isLogin)
                                setError(null)
                            }}
                            className="text-sm text-white/60 hover:text-[#FF4D29] font-medium transition-colors"
                        >
                            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                        </button>
                    </div>
                </div>

                {/* Subtle Grid Background for Left Column */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
            </div>

            {/* Right Column - Visuals */}
            <div className="hidden lg:flex relative bg-[#0A0A0A] flex-col justify-center items-center p-12 overflow-hidden border-l border-white/5">
                {/* Abstract Code Background */}
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-0 right-0 p-12 font-mono text-xs text-[#FF4D29] leading-relaxed select-none pointer-events-none">
                        {`function learn() {
  while(alive) {
    eat();
    sleep();
    code();
    repeat();
  }
}`}
                    </div>
                    <div className="absolute bottom-0 left-0 p-12 font-mono text-xs text-blue-500 leading-relaxed select-none pointer-events-none">
                        {`const future = await build(dreams);
if (future.isSuccess) {
  celebrate();
} else {
  debug();
}`}
                    </div>
                </div>

                {/* Gradient Orbs */}
                <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#FF4D29]/20 rounded-full blur-[128px]" />
                <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[128px]" />

                {/* Content Card */}
                <div className="relative z-10 max-w-md">
                    <div className="w-16 h-16 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl flex items-center justify-center mb-8 shadow-2xl">
                        <Terminal size={32} className="text-white" />
                    </div>

                    <blockquote className="text-3xl font-medium text-white leading-tight mb-6">
                        "Talk is cheap. Show me the code."
                    </blockquote>

                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                            <span className="font-bold text-white">LT</span>
                        </div>
                        <div>
                            <div className="font-bold text-white">Linus Torvalds</div>
                            <div className="text-sm text-white/40">Creator of Linux</div>
                        </div>
                    </div>
                </div>

                {/* Floating Icons */}
                <motion.div
                    animate={{ y: [0, -20, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-20 left-20 text-white/10"
                >
                    <Code2 size={48} />
                </motion.div>
                <motion.div
                    animate={{ y: [0, 20, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="absolute bottom-20 right-20 text-white/10"
                >
                    <Cpu size={48} />
                </motion.div>
            </div>
        </div>
    )
}
