import Link from "next/link";
import { ArrowRight, Terminal, BookOpen, Cpu, Sparkles, Plus, ChevronRight, Brain, Activity, Zap, Trophy, Flame, TrendingUp } from "lucide-react";
import { getProjects } from "@/lib/project-utils";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getUserStats } from "./actions";

export const dynamic = "force-dynamic";

export default async function Home() {
  const projects = await getProjects();
  const stats = await getUserStats();

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] font-sans selection:bg-blue-100 selection:text-blue-900 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1200px] mx-auto px-6 py-12 sm:py-20 w-full">

        {/* Hero Section */}
        <div className="mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-5xl sm:text-7xl font-semibold tracking-tight text-[#1D1D1F] mb-4">
            Welcome back.
          </h1>
          <p className="text-xl text-[#86868B] font-medium max-w-2xl">
            Your learning engine is ready. You have {projects.length} active projects.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 auto-rows-[minmax(180px,auto)] animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">

          {/* The Brain - Large Card (2x2) */}
          <Link href="/brain" className="col-span-1 md:col-span-2 md:row-span-2 group relative overflow-hidden rounded-[32px] bg-white p-8 shadow-[0_2px_40px_rgba(0,0,0,0.04)] transition-all hover:scale-[1.02] hover:shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-indigo-50 rounded-full blur-3xl group-hover:bg-white/20 transition-colors duration-500"></div>

            <div className="relative z-10 h-full flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div className="p-4 bg-[#F5F5F7] rounded-full group-hover:bg-white/20 group-hover:backdrop-blur-md transition-colors">
                  <Brain className="text-[#1D1D1F] group-hover:text-white transition-colors" size={32} />
                </div>
              </div>
              <div>
                <h3 className="text-3xl font-semibold text-[#1D1D1F] group-hover:text-white transition-colors mb-2">The Brain</h3>
                <p className="text-[#86868B] group-hover:text-indigo-100 text-lg font-medium transition-colors max-w-xs">
                  Spaced repetition system active. {stats.cardsReviewed} cards reviewed.
                </p>
              </div>
            </div>
          </Link>

          {/* Streak - Small Card (1x1) */}
          <div className="col-span-1 md:col-span-1 md:row-span-1 rounded-[32px] bg-white p-8 shadow-[0_2px_40px_rgba(0,0,0,0.04)] flex flex-col justify-between group hover:scale-[1.02] transition-transform">
            <div className="flex justify-between items-center">
              <Flame className="text-orange-500" size={28} />
              <span className="text-xs font-bold text-[#86868B] uppercase tracking-wider">Streak</span>
            </div>
            <div>
              <span className="text-5xl font-semibold text-[#1D1D1F] tracking-tighter">{stats.currentStreak}</span>
              <span className="text-lg text-[#86868B] font-medium ml-1">days</span>
            </div>
          </div>

          {/* Level - Small Card (1x1) */}
          <div className="col-span-1 md:col-span-1 md:row-span-1 rounded-[32px] bg-white p-8 shadow-[0_2px_40px_rgba(0,0,0,0.04)] flex flex-col justify-between group hover:scale-[1.02] transition-transform">
            <div className="flex justify-between items-center">
              <Trophy className="text-yellow-500" size={28} />
              <span className="text-xs font-bold text-[#86868B] uppercase tracking-wider">Level</span>
            </div>
            <div>
              <span className="text-5xl font-semibold text-[#1D1D1F] tracking-tighter">{Math.floor(stats.totalXp / 1000)}</span>
              <span className="text-lg text-[#86868B] font-medium ml-1">xp</span>
            </div>
          </div>

          {/* New Path - Wide Card (2x1) */}
          <Link href="/new-path" className="col-span-1 md:col-span-2 md:row-span-1 group relative overflow-hidden rounded-[32px] bg-[#1D1D1F] p-8 shadow-[0_2px_40px_rgba(0,0,0,0.04)] transition-all hover:scale-[1.02] hover:shadow-xl flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-semibold text-white mb-1">Start a new path</h3>
              <p className="text-[#86868B] font-medium">Architect your next curriculum.</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-[#1D1D1F] text-white transition-all">
              <Plus size={24} />
            </div>
          </Link>

          {/* Analytics - Small Card (1x1) */}
          <Link href="/stats" className="col-span-1 md:col-span-1 md:row-span-1 rounded-[32px] bg-white p-8 shadow-[0_2px_40px_rgba(0,0,0,0.04)] flex flex-col justify-between group hover:scale-[1.02] transition-transform">
            <div className="flex justify-between items-center">
              <Activity className="text-blue-500" size={28} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#1D1D1F]">Analytics</h3>
              <p className="text-sm text-[#86868B]">View velocity.</p>
            </div>
          </Link>

          {/* Placeholder / Quote - Small Card (1x1) */}
          <div className="col-span-1 md:col-span-1 md:row-span-1 rounded-[32px] bg-gradient-to-br from-blue-500 to-cyan-500 p-8 shadow-[0_2px_40px_rgba(0,0,0,0.04)] flex flex-col justify-center items-center text-center group hover:scale-[1.02] transition-transform">
            <Sparkles className="text-white mb-2" size={32} />
            <p className="text-white font-medium text-sm">"Code is poetry."</p>
          </div>


          {/* Active Projects List - Tall Card (2x2 or 4xAuto) */}
          <div className="col-span-1 md:col-span-4 rounded-[32px] bg-white p-8 shadow-[0_2px_40px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-semibold text-[#1D1D1F]">Active Projects</h3>
              <Link href="/new-path" className="text-sm font-medium text-blue-600 hover:underline">View all</Link>
            </div>

            {projects.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-[#86868B] mb-4">No active projects.</p>
                <Link href="/new-path" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1D1D1F] text-white font-medium hover:bg-black transition-colors">
                  Create Project <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/project/${project.id}`}
                    className="group flex items-center gap-4 p-4 rounded-2xl hover:bg-[#F5F5F7] transition-colors border border-transparent hover:border-black/[0.05]"
                  >
                    <div className="h-14 w-14 rounded-2xl bg-[#F5F5F7] flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                      <Cpu className="text-[#1D1D1F]" size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-lg font-semibold text-[#1D1D1F] truncate">{project.name}</h4>
                      <p className="text-[#86868B] text-sm truncate">{project.northStar}</p>
                    </div>
                    <ChevronRight className="text-[#86868B] group-hover:text-[#1D1D1F] transition-colors" />
                  </Link>
                ))}
              </div>
            )}
          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
}