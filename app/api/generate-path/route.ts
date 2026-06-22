import { NextRequest, NextResponse } from 'next/server';
import { aiModel as google, aiProModel } from '@/lib/ai-provider';
import { generateObject } from 'ai';
import { z } from 'zod';
import { db } from '@/lib/db';
import { projects } from '@/db/schema';

import { checkAdminApi } from '@/lib/admin-check';

export async function POST(req: NextRequest) {
  const { authorized, status, error, user } = await checkAdminApi();
  if (!authorized || !user) {
    return NextResponse.json({ error }, { status });
  }

  try {
    const { northStar, rigour } = await req.json();

    if (!northStar) {
      return NextResponse.json({ error: 'North Star is required' }, { status: 400 });
    }

    const prompt = `You are a university curriculum designer. Create a rigorous, multi-module dependency tree for learning "${northStar}". 
    The user has selected a rigour level of "${rigour}". 
    Include prerequisites, theory checks, and a final Capstone project.
    Return the curriculum as a JSON object with the following structure:
    {
      "title": "Curriculum Title",
      "description": "Overall description of the curriculum",
      "modules": [
        {
          "id": "unique-module-id",
          "title": "Module Title",
          "description": "Module description",
          "lessons": [
            {
              "id": "unique-lesson-id",
              "title": "Lesson Title",
              "type": "theory" | "prerequisite" | "theory_check" | "capstone",
              "content": "Lesson content or description",
              "dependencies": ["module-id-or-lesson-id"] // Optional: IDs of modules/lessons that must be completed first
            }
          ]
        }
      ]
    }`;

    const { object: curriculum } = await generateObject({
      model: aiProModel(),
      schema: z.object({
        title: z.string(),
        description: z.string(),
        modules: z.array(
          z.object({
            id: z.string(),
            title: z.string(),
            description: z.string(),
            lessons: z.array(
              z.object({
                id: z.string(),
                title: z.string(),
                type: z.enum(['theory', 'prerequisite', 'theory_check', 'capstone']),
                content: z.string(),
                dependencies: z.array(z.string()).optional(),
              }),
            ),
          }),
        ),
      }),
      prompt: prompt,
    });

    // Save the curriculum to the database
    const [newProject] = await db.insert(projects).values({
      userId: user.id, // Use actual user ID
      name: curriculum.title,
      northStar: northStar,
      rigour: rigour,
      curriculum: curriculum as any, // Drizzle's jsonb type might need 'as any'
    }).returning({ id: projects.id });

    return NextResponse.json({ projectId: newProject.id });
  } catch (error: any) {
    console.error('Error generating path:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}