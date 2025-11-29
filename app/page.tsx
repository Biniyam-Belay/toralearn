import Link from "next/link";
import { ArrowRight, Terminal, BookOpen, Cpu } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-dark text-white">
      <main className="container mx-auto flex flex-col items-center px-4 py-16 text-center sm:py-32">
        <div className="mb-8 flex items-center justify-center space-x-3 rounded-full bg-gray-800/50 px-4 py-2 backdrop-blur-sm border border-gray-700">
          <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
          <span className="text-sm font-medium text-gray-300">AI-Powered Project-Based Learning</span>
        </div>

        <h1 className="mb-6 text-5xl font-extrabold tracking-tight sm:text-7xl text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-emerald-400">
          ToraLearn
        </h1>
        
        <p className="mb-10 max-w-2xl text-lg text-gray-400 sm:text-xl leading-relaxed">
          Stop watching tutorials. Start building. define your "North Star" goal, 
          and let our AI architect a custom project-based curriculum just for you.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
          <Link
            href="/new-path"
            className="group flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-8 py-4 text-lg font-semibold text-white transition-all hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/25 active:scale-95"
          >
            Start Your Journey
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
          
          {/* 
          <Link
            href="/projects"
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-700 bg-gray-800/50 px-8 py-4 text-lg font-semibold text-gray-300 transition-all hover:bg-gray-800 hover:text-white hover:border-gray-600 active:scale-95"
          >
            View Projects
          </Link>
           */}
        </div>

        <div className="mt-24 grid grid-cols-1 gap-8 text-left sm:grid-cols-3 text-gray-400">
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 transition-colors hover:border-gray-700 hover:bg-gray-900">
            <div className="mb-4 inline-block rounded-lg bg-blue-900/30 p-3 text-blue-400">
              <Terminal className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-xl font-bold text-white">Hands-on Coding</h3>
            <p>Learn by doing with an integrated code editor and instant feedback loops.</p>
          </div>
          
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 transition-colors hover:border-gray-700 hover:bg-gray-900">
            <div className="mb-4 inline-block rounded-lg bg-emerald-900/30 p-3 text-emerald-400">
              <Cpu className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-xl font-bold text-white">AI Guidance</h3>
            <p>Your personal AI tutor generates quizzes, checks your code, and unblocks you.</p>
          </div>

          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 transition-colors hover:border-gray-700 hover:bg-gray-900">
            <div className="mb-4 inline-block rounded-lg bg-purple-900/30 p-3 text-purple-400">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-xl font-bold text-white">Custom Curriculum</h3>
            <p>From "casual interest" to "deep dive", tailor the rigour to your needs.</p>
          </div>
        </div>
      </main>
    </div>
  );
}