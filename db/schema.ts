import { pgTable, serial, text, timestamp, integer, boolean, jsonb, foreignKey, unique } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  clerkId: text('clerk_id').unique().notNull(), // Using this for Supabase ID now
  email: text('email').notNull(),
  name: text('name'),
  avatarUrl: text('avatar_url'),
  tier: text('tier').default('free').notNull(), // 'free', 'pro'
  stripeCustomerId: text('stripe_customer_id').unique(),
  stripeSubscriptionId: text('stripe_subscription_id').unique(),
  stripePriceId: text('stripe_price_id'),
  stripeCurrentPeriodEnd: timestamp('stripe_current_period_end'),
  xp: integer('xp').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  // Profile fields
  username: text('username').unique(),
  bio: text('bio'),
  website: text('website'),
  twitterHandle: text('twitter_handle'),
  githubHandle: text('github_handle'),
  isVerified: boolean('is_verified').default(false).notNull(),
  role: text('role').default('user').notNull(), // 'user', 'admin'
});

export const reports = pgTable('reports', {
  id: serial('id').primaryKey(),
  reporterId: text('reporter_id').notNull(), // Clerk ID
  targetId: text('target_id').notNull(), // ID of the reported item (user ID, project ID, etc.)
  targetType: text('target_type').notNull(), // 'user', 'project'
  reason: text('reason').notNull(),
  details: text('details'),
  status: text('status').default('pending').notNull(), // 'pending', 'resolved', 'dismissed'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const comments = pgTable('comments', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').references(() => projects.id).notNull(),
  moduleIndex: integer('module_index').notNull(),
  lessonIndex: integer('lesson_index').notNull(),
  userId: text('user_id').notNull(), // Clerk ID
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});





export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Assuming clerkId from users
  name: text('name').notNull(),
  northStar: text('north_star'),
  rigour: text('rigour'), // Casual, Deep Dive
  curriculum: jsonb('curriculum'), // JSON structure of modules/lessons
  isPublic: boolean('is_public').default(false).notNull(),
  clonedFromId: integer('cloned_from_id'),
  enrollments: integer('enrollments').default(0).notNull(),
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

export const geminiCache = pgTable('gemini_cache', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').references(() => projects.id).notNull(),
  cacheKey: text('cache_key').unique().notNull(),
  cacheName: text('cache_name').notNull(),
  fileContents: text('file_contents').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const projectFiles = pgTable('project_files', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').references(() => projects.id).notNull(),
  fileName: text('file_name').notNull(),
  fileContent: text('file_content').notNull(),
  lastModifiedAt: timestamp('last_modified_at').defaultNow().notNull(),
}, (table) => {
  return {
    unq: unique('project_file_unq').on(table.projectId, table.fileName),
  };
});

export const spacedRepetitionItems = pgTable('spaced_repetition_items', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  projectId: integer('project_id').references(() => projects.id),
  deckId: integer('deck_id').references(() => decks.id),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  nextReviewAt: timestamp('next_review_at').notNull(),
  interval: integer('interval').default(0).notNull(), // In days, 0 = new card
  easeFactor: integer('ease_factor').default(250).notNull(), // Multiplied by 100 (2.5 = 250)
  repetitions: integer('repetitions').default(0).notNull(), // Number of successful reviews
  lastReviewedAt: timestamp('last_reviewed_at'),
  totalReviews: integer('total_reviews').default(0).notNull(),
  easyCount: integer('easy_count').default(0).notNull(),
  goodCount: integer('good_count').default(0).notNull(),
  hardCount: integer('hard_count').default(0).notNull(),
  againCount: integer('again_count').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const activityLog = pgTable('activity_log', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  actionType: text('action_type').notNull(), // 'lesson_complete', 'flashcard_review', 'project_create'
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const lessonFeedback = pgTable('lesson_feedback', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').references(() => projects.id).notNull(),
  moduleIndex: integer('module_index').notNull(),
  lessonIndex: integer('lesson_index').notNull(),
  userId: text('user_id').notNull(), // 'guest_user' for now
  isPositive: boolean('is_positive').notNull(),
  comment: text('comment'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const decks = pgTable('decks', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userChallenges = pgTable('user_challenges', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  challengeId: text('challenge_id').notNull(),
  status: text('status').notNull(), // 'completed', 'failed'
  code: text('code'), // The user's solution
  completedAt: timestamp('completed_at').defaultNow().notNull(),
}, (table) => ({
  unq: unique('user_challenge_unq').on(table.userId, table.challengeId),
}));

export const interviewPreps = pgTable('interview_preps', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  targetRole: text('target_role').notNull(), // e.g. "Senior Frontend Engineer"
  experienceLevel: text('experience_level').notNull(), // 'junior', 'mid', 'senior'
  curriculum: jsonb('curriculum').notNull(), // The generated path
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// --- Interview Platform Schema ---

export const interviewTracks = pgTable('interview_tracks', {
  id: text('id').primaryKey(), // e.g., 'frontend-master'
  title: text('title').notNull(),
  description: text('description').notNull(),
  icon: text('icon').notNull(),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const interviewModules = pgTable('interview_modules', {
  id: serial('id').primaryKey(),
  trackId: text('track_id').references(() => interviewTracks.id).notNull(),
  title: text('title').notNull(),
  description: text('description'),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const interviewChallenges = pgTable('interview_challenges', {
  id: text('id').primaryKey(), // e.g., 'algo-flatten'
  moduleId: integer('module_id').references(() => interviewModules.id).notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  difficulty: text('difficulty').notNull(), // 'Easy', 'Medium', 'Hard'
  timeLimit: integer('time_limit').notNull(), // in minutes
  type: text('type').notNull(), // 'react', 'javascript', 'quiz', 'behavioral', etc.
  starterCode: text('starter_code'),
  solutionCode: text('solution_code'),
  testCases: text('test_cases'),
  behavioralPrompt: text('behavioral_prompt'),
  xp: integer('xp').notNull().default(50),
  tags: jsonb('tags').$type<string[]>().default([]),
  hints: jsonb('hints').$type<string[]>().default([]),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const interviewQuizQuestions = pgTable('interview_quiz_questions', {
  id: serial('id').primaryKey(),
  challengeId: text('challenge_id').references(() => interviewChallenges.id).notNull(),
  question: text('question').notNull(),
  options: jsonb('options').notNull(), // string[]
  answer: text('answer').notNull(),
  explanation: text('explanation'),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Relations
import { relations } from 'drizzle-orm';

export const interviewTracksRelations = relations(interviewTracks, ({ many }) => ({
  modules: many(interviewModules),
}));

export const interviewModulesRelations = relations(interviewModules, ({ one, many }) => ({
  track: one(interviewTracks, {
    fields: [interviewModules.trackId],
    references: [interviewTracks.id],
  }),
  challenges: many(interviewChallenges),
}));

export const interviewChallengesRelations = relations(interviewChallenges, ({ one, many }) => ({
  module: one(interviewModules, {
    fields: [interviewChallenges.moduleId],
    references: [interviewModules.id],
  }),
  quizQuestions: many(interviewQuizQuestions),
}));

export const interviewQuizQuestionsRelations = relations(interviewQuizQuestions, ({ one }) => ({
  challenge: one(interviewChallenges, {
    fields: [interviewQuizQuestions.challengeId],
    references: [interviewChallenges.id],
  }),
}));