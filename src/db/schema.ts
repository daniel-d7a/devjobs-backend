import { sqliteTable, text, integer, primaryKey, index } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: text('created_at').notNull(),
});

export const jobs = sqliteTable(
  'jobs',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    companyName: text('company_name').notNull(),
    companyLogo: text('company_logo'),
    companyWebsite: text('company_website'),
    location: text('location').notNull(),
    isRemote: integer('is_remote', { mode: 'boolean' }).notNull().default(false),
    jobType: text('job_type').notNull(),
    category: text('category').notNull(),
    experienceLevel: text('experience_level').notNull(),
    salaryMin: integer('salary_min'),
    salaryMax: integer('salary_max'),
    currency: text('currency').notNull().default('USD'),
    description: text('description').notNull(),
    requirements: text('requirements').notNull(),
    tags: text('tags').notNull(),
    applyUrl: text('apply_url').notNull(),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('jobs_user_id_idx').on(table.userId),
    index('jobs_created_at_idx').on(table.createdAt),
    index('jobs_category_idx').on(table.category),
    index('jobs_job_type_idx').on(table.jobType),
    index('jobs_is_remote_idx').on(table.isRemote),
  ]
);

export const savedJobs = sqliteTable(
  'saved_jobs',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    jobId: text('job_id')
      .notNull()
      .references(() => jobs.id, { onDelete: 'cascade' }),
    savedAt: text('saved_at').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.jobId] }),
    index('saved_jobs_job_id_idx').on(table.jobId),
    index('saved_jobs_user_saved_at_idx').on(table.userId, table.savedAt),
  ]
);

export type UserRow = typeof users.$inferSelect;
export type JobRow = typeof jobs.$inferSelect;
export type SavedJobRow = typeof savedJobs.$inferSelect;
