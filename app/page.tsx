import Link from "next/link";
import { ArrowRight, Sparkles, Brain, Code2, Zap, CheckCircle2, Layers, Play } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans selection:bg-black selection:text-white flex flex-col">
      <Navbar user={user} />

      <main className="flex-1 w-full">

        {/* --- HERO SECTION --- */}
        <section className="relative pt-32 pb-32 overflow-hidden">
          <div className="max-w-5xl mx-auto px-6 relative z-10 text-center">

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-widest mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <Sparkles size={12} />
              <span>AI-Powered Learning</span>
            </div>

            <h1 className="text-6xl sm:text-8xl font-medium tracking-tighter text-black mb-8 max-w-4xl mx-auto leading-[0.95] animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
              Master any skill. <br />
              <span className="text-slate-400">Faster.</span>
            </h1>

            <p className="text-xl text-slate-500 font-light max-w-2xl mx-auto mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200 leading-relaxed">
              Generate a custom curriculum, interactive coding lessons, and spaced repetition flashcards. Your personal AI tutor is here.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
              <Link
                href={user ? "/dashboard" : "/login"}
                className="px-10 py-4 rounded-full bg-black text-white font-medium text-lg hover:bg-slate-800 transition-all flex items-center gap-2"
              >
                {user ? "Go to Dashboard" : "Start Learning"}
                <ArrowRight size={18} />
              </Link>
              <Link
                href="#how-it-works"
                className="px-10 py-4 rounded-full bg-white text-slate-900 font-medium text-lg border border-slate-200 hover:border-slate-400 transition-all"
              >
                How it works
              </Link>
            </div>
          </div>
        </section>

        {/* --- FEATURES SECTION --- */}
        <section id="features" className="py-32 border-t border-slate-100">
          <div className="max-w-5xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
              {/* Feature 1 */}
              <div className="group">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-900 mb-6 group-hover:bg-black group-hover:text-white transition-colors">
                  <Layers size={20} />
                </div>
                <h3 className="text-xl font-medium text-slate-900 mb-3">Custom Curriculum</h3>
                <p className="text-slate-500 leading-relaxed font-light">
                  Tell the AI your "North Star" goal. It generates a complete dependency graph of modules and lessons to get you there.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="group">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-900 mb-6 group-hover:bg-black group-hover:text-white transition-colors">
                  <Code2 size={20} />
                </div>
                <h3 className="text-xl font-medium text-slate-900 mb-3">Interactive Coding</h3>
                <p className="text-slate-500 leading-relaxed font-light">
                  Write code directly in the browser. The AI verifies your solution line-by-line and provides instant feedback.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="group">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-900 mb-6 group-hover:bg-black group-hover:text-white transition-colors">
                  <Brain size={20} />
                </div>
                <h3 className="text-xl font-medium text-slate-900 mb-3">The Brain</h3>
                <p className="text-slate-500 leading-relaxed font-light">
                  Never forget what you learn. Our spaced repetition system automatically schedules reviews for key concepts.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* --- HOW IT WORKS --- */}
        <section id="how-it-works" className="py-32 bg-white border-t border-slate-100">
          <div className="max-w-5xl mx-auto px-6">
            <div className="flex flex-col md:flex-row items-start gap-20">
              <div className="flex-1 sticky top-32">
                <h2 className="text-4xl sm:text-5xl font-medium tracking-tight text-slate-900 mb-6">How it works.</h2>
                <p className="text-xl text-slate-500 font-light max-w-sm">
                  Three simple steps to master any new technology stack.
                </p>
              </div>

              <div className="flex-1 space-y-20">
                <div className="group">
                  <span className="text-6xl font-bold text-slate-100 group-hover:text-slate-200 transition-colors">01</span>
                  <h3 className="text-2xl font-medium text-slate-900 mt-4 mb-2">Set your Goal</h3>
                  <p className="text-slate-500 font-light leading-relaxed">
                    Define your "North Star" (e.g., "Build a SaaS with Next.js"). The AI analyzes the requirements.
                  </p>
                </div>

                <div className="group">
                  <span className="text-6xl font-bold text-slate-100 group-hover:text-slate-200 transition-colors">02</span>
                  <h3 className="text-2xl font-medium text-slate-900 mt-4 mb-2">Generate Path</h3>
                  <p className="text-slate-500 font-light leading-relaxed">
                    We architect a custom roadmap with modules, reading materials, and coding challenges.
                  </p>
                </div>

                <div className="group">
                  <span className="text-6xl font-bold text-slate-100 group-hover:text-slate-200 transition-colors">03</span>
                  <h3 className="text-2xl font-medium text-slate-900 mt-4 mb-2">Learn & Build</h3>
                  <p className="text-slate-500 font-light leading-relaxed">
                    Complete interactive lessons. The AI reviews your code and tracks your progress.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- CTA SECTION --- */}
        <section className="py-32 bg-black text-white">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-4xl sm:text-6xl font-medium tracking-tight mb-8">Ready to start?</h2>
            <p className="text-xl text-slate-400 font-light mb-12 max-w-2xl mx-auto">
              Join thousands of developers who are mastering new skills faster with AI.
            </p>
            <Link
              href={user ? "/new-path" : "/login"}
              className="inline-flex items-center gap-2 px-10 py-5 rounded-full bg-white text-black font-bold text-lg hover:bg-slate-200 transition-all"
            >
              <Zap size={20} className="fill-black" />
              {user ? "Create New Project" : "Get Started for Free"}
            </Link>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}