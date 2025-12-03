'use server';

import { db } from '@/lib/db';
import { projects } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Curriculum, Lesson } from '@/lib/project-utils';
import { revalidatePath } from 'next/cache';

export async function updateLesson(projectId: number, moduleIndex: number, lessonIndex: number, lessonData: Lesson) {
  const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
  
  if (!project) throw new Error("Project not found");

  const curriculum = project.curriculum as unknown as Curriculum;
  
  if (!curriculum.modules[moduleIndex] || !curriculum.modules[moduleIndex].lessons[lessonIndex]) {
    throw new Error("Lesson path not found");
  }

  // Update the lesson
  curriculum.modules[moduleIndex].lessons[lessonIndex] = lessonData;

  await db.update(projects)
    .set({ curriculum: curriculum as any })
    .where(eq(projects.id, projectId));

  revalidatePath(`/admin/project/${projectId}`);
  revalidatePath(`/project/${projectId}`); // Revalidate the user view too
  
  return { success: true };
}
