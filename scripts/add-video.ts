import { db } from '../lib/db';
import { projects } from '../db/schema';
import { eq } from 'drizzle-orm';

async function addVideoToLesson() {
    // Target Project 28
    const projectId = '28';
    const [project] = await db.select().from(projects).where(eq(projects.id, projectId));

    if (!project) {
        console.error(`Project ${projectId} not found`);
        return;
    }

    const curriculum = project.curriculum as any;
    if (curriculum && curriculum.modules && curriculum.modules[0] && curriculum.modules[0].lessons && curriculum.modules[0].lessons[0]) {
        // Add a sample YouTube video to the first lesson
        curriculum.modules[0].lessons[0].videoUrl = 'https://youtu.be/xa_5_7yWhHM?si=7zOgjIFNCChJFt1F';

        await db.update(projects)
            .set({ curriculum: curriculum })
            .where(eq(projects.id, projectId));

        console.log(`Updated Project ${projectId} Lesson 1 with video URL.`);
    } else {
        console.error('Invalid curriculum structure');
    }
}

addVideoToLesson().catch(console.error);
