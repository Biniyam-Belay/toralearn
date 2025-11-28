import React from 'react';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { projects } from '@/db/schema';
import { eq } from 'drizzle-orm';
import Sidebar from '@/components/Sidebar';
import EditorLayout from '@/components/EditorLayout';

interface ProjectLayoutProps {
  children: React.ReactNode;
  params: { id: string };
}

export default async function ProjectLayout({ children, params }: ProjectLayoutProps) {
  const projectId = parseInt(params.id);

  if (isNaN(projectId)) {
    notFound();
  }

  const [project] = await db.select().from(projects).where(eq(projects.id, projectId));

  if (!project) {
    notFound();
  }

  // For now, the sidebar will just display a placeholder.
  // In a full implementation, it would render the curriculum tree.
  const projectSidebar = (
    <Sidebar>
      <h2 className="text-xl font-bold mb-4 text-white">{project.name}</h2>
      <p className="text-gray-300">{project.northStar}</p>
      {/* Render curriculum tree here */}
    </Sidebar>
  );

  return (
    <EditorLayout sidebar={projectSidebar} editor={children} />
  );
}