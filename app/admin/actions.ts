'use server';

import { db } from '@/lib/db';
import { projects, comments, curriculumNodes, chatHistory, geminiCache, projectFiles, spacedRepetitionItems, lessonFeedback } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { Curriculum, Lesson } from '@/lib/project-utils';
import { revalidatePath } from 'next/cache';

export async function updateLesson(projectId: string, moduleIndex: number, lessonIndex: number, lessonData: Lesson) {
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

export async function deleteProject(id: string) {
  // Delete related records first to satisfy foreign key constraints
  await db.delete(comments).where(eq(comments.projectId, id));
  await db.delete(curriculumNodes).where(eq(curriculumNodes.projectId, id));
  await db.delete(chatHistory).where(eq(chatHistory.projectId, id));
  await db.delete(geminiCache).where(eq(geminiCache.projectId, id));
  await db.delete(projectFiles).where(eq(projectFiles.projectId, id));
  await db.delete(spacedRepetitionItems).where(eq(spacedRepetitionItems.projectId, id));
  await db.delete(lessonFeedback).where(eq(lessonFeedback.projectId, id));

  // Finally delete the project
  await db.delete(projects).where(eq(projects.id, id));

  revalidatePath('/admin');
  revalidatePath('/');
}
