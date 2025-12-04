import { db } from '@/lib/db';
import { projects } from '@/db/schema';
import { eq } from 'drizzle-orm';

export interface Lesson {
  title: string;
  type: 'reading' | 'quiz' | 'coding' | 'capstone';
  description: string;
  content?: string; // For reading
  files?: { [key: string]: string }; // For coding
  questions?: { question: string; options: string[]; answer: string }[]; // For quiz
  completed?: boolean;
  videoUrl?: string;
}

export interface Module {
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface Curriculum {
  modules: Module[];
}

export const getProject = async (id: number) => {
  const [project] = await db.select().from(projects).where(eq(projects.id, id));
  return project;
};

export const getProjects = async (userId?: string) => {
  if (userId) {
    return await db.select().from(projects).where(eq(projects.userId, userId));
  }
  return await db.select().from(projects);
};
