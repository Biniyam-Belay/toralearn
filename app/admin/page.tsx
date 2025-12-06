import { getProjects } from '@/lib/project-utils';
import Link from 'next/link';
import { Plus, Layout, Users, Activity, ArrowRight, Settings, FileCode, Layers } from 'lucide-react';
import DeleteButton from '@/components/admin/DeleteButton';
import { deleteProject } from './actions';

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const projects = await getProjects();

  return (
    <div className="min-h-screen bg-[#050505] font-sans text-white selection:bg-[#FF4D29]/30 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">Admin Console</h1>
            <p className="text-gray-400 mt-2">Manage your platform content and settings</p>
          </div>
          <div className="flex gap-3">
            <Link href="/admin/interview" className="flex items-center gap-2 px-4 py-2 bg-[#111] hover:bg-[#222] text-white rounded-lg font-medium border border-white/10 transition-colors">
              <Layers size={18} /> Interview Tracks
            </Link>
            <button className="flex items-center gap-2 px-4 py-2 bg-[#FF4D29] hover:bg-[#FF3D19] text-white rounded-lg font-bold shadow-lg shadow-[#FF4D29]/20 transition-all">
              <Plus size={18} /> New Project
            </button>
          </div>
        </div>

        {/* Quick Stats / Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/admin/interview" className="group bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 hover:border-[#FF4D29]/50 transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#FF4D29]/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#111] rounded-xl text-[#FF4D29]">
                <Layers size={24} />
              </div>
              <ArrowRight size={20} className="text-gray-600 group-hover:text-[#FF4D29] -translate-x-2 group-hover:translate-x-0 opacity-0 group-hover:opacity-100 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Interview Tracks</h3>
            <p className="text-sm text-gray-400">Manage tracks, modules, and challenges</p>
          </Link>

          <div className="group bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 hover:border-[#FF4D29]/50 transition-all relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#111] rounded-xl text-blue-500">
                <Users size={24} />
              </div>
            </div>
            <h3 className="text-lg font-bold text-white mb-1">User Management</h3>
            <p className="text-sm text-gray-400">View and manage registered users</p>
          </div>

          <div className="group bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 hover:border-[#FF4D29]/50 transition-all relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#111] rounded-xl text-emerald-500">
                <Activity size={24} />
              </div>
            </div>
            <h3 className="text-lg font-bold text-white mb-1">System Analytics</h3>
            <p className="text-sm text-gray-400">Platform usage and performance stats</p>
          </div>
        </div>

        {/* Projects List */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Layout size={20} className="text-[#FF4D29]" /> Active Projects
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {projects.length === 0 ? (
              <div className="p-12 text-center border border-dashed border-white/10 rounded-2xl bg-[#0A0A0A]">
                <p className="text-gray-500">No projects found.</p>
              </div>
            ) : projects.map((project) => (
              <div key={project.id} className="bg-[#0A0A0A] rounded-xl border border-white/10 p-6 flex items-center justify-between group hover:border-white/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-[#111] flex items-center justify-center text-gray-400 border border-white/5 font-bold text-lg">
                    {project.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">{project.name}</h3>
                    <p className="text-sm text-gray-400">{project.northStar}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/admin/project/${project.id}`}
                    className="flex items-center gap-2 px-4 py-2 bg-[#111] hover:bg-white hover:text-black text-white rounded-lg text-sm font-bold transition-all"
                  >
                    <Settings size={16} /> Manage Content
                  </Link>
                  <DeleteButton
                    id={project.id}
                    onDelete={deleteProject}
                    entityName="Project"
                    className="p-2 hover:bg-red-500/10 rounded-lg"
                  />
                </div>
              </div>
            ))}
          </div>
        </div >
      </div >
    </div >
  );
}
