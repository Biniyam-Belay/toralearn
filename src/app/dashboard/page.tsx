// src/app/dashboard/page.tsx
import { db } from '@/lib/db';
import { projects } from '@/db/schema';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import React from 'react';

export default async function DashboardPage() {
  const allProjects = await db.select().from(projects);

  return (
    <div className="flex-1 flex flex-col p-8 text-slate-200">
      <h1 className="text-3xl font-bold mb-8">Your Learning Paths</h1>

      {allProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-[#0f172a]/40 rounded-xl border border-white/5 shadow-sm text-slate-400">
          <Sparkles size={48} className="mb-4 text-indigo-400" />
          <p className="text-lg mb-2">No learning paths created yet.</p>
          <p className="text-sm">Start by creating a new project to generate your North Star curriculum!</p>
          {/* TODO: Add a button to create a new project */}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allProjects.map((project) => (
            <Link key={project.id} href={`/project/${project.id}`} className="block">
              <div className="bg-[#0f172a]/40 rounded-xl border border-white/5 shadow-sm p-6 hover:border-indigo-500/50 transition-all duration-200 h-full flex flex-col">
                <h2 className="text-xl font-bold text-white mb-2">{project.name}</h2>
                <p className="text-sm text-slate-400 mb-4 flex-1">{project.northStar}</p>
                <div className="flex items-center text-xs text-slate-500">
                  <span className="mr-1">Rigour:</span>
                  <span className="font-medium text-indigo-400">{project.rigour}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
