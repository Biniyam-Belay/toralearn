import { getProjects } from '@/lib/project-utils';
import Link from 'next/link';
import { Shield } from 'lucide-react';

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const allProjects = await getProjects();

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
           <div className="p-3 bg-indigo-600 rounded-lg text-white">
             <Shield size={24} />
           </div>
           <div>
             <h1 className="text-3xl font-bold text-slate-900">Admin Console</h1>
             <p className="text-slate-500">Content Management & Hybrid Authoring</p>
           </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
            <h2 className="font-semibold text-slate-700">All Projects ({allProjects.length})</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {allProjects.length === 0 ? (
                <div className="p-8 text-center text-slate-500">No projects found.</div>
            ) : allProjects.map((project) => (
              <div key={project.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                <div>
                  <h3 className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">{project.name}</h3>
                  <p className="text-sm text-slate-500">{project.northStar}</p>
                </div>
                <div className="flex items-center gap-4">
                   <span className="text-xs font-mono text-slate-400">{new Date(project.createdAt).toLocaleDateString()}</span>
                   <Link 
                     href={`/admin/project/${project.id}`}
                     className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-all shadow-sm"
                   >
                     Manage Content
                   </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
