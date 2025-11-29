import { pgTable, serial, text, timestamp, jsonb, boolean, integer, foreignKey } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  clerkId: text('clerk_id').unique().notNull(),
  email: text('email').unique().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Assuming clerkId from users
  name: text('name').notNull(),
  northStar: text('north_star'),
  rigour: text('rigour'), // Casual, Deep Dive
  curriculum: jsonb('curriculum'), // JSON structure of modules/lessons
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const curriculumNodes = pgTable('curriculum_nodes', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').references(() => projects.id).notNull(),
  parentId: integer('parent_id'), // For dependency tree
  title: text('title').notNull(),
  type: text('type').notNull(), // e.g., 'module', 'lesson', 'prerequisite', 'theory_check', 'capstone'
  content: text('content'),
  isCompleted: boolean('is_completed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  parentReference: foreignKey({
    columns: [table.parentId],
    foreignColumns: [table.id],
  }),
}));

export const chatHistory = pgTable('chat_history', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').references(() => projects.id).notNull(),
  role: text('role').notNull(), // 'user' or 'assistant'
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});