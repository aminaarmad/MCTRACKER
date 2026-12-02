import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const trackedRepos = sqliteTable('tracked_repos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  org: text('org').notNull(),
  name: text('name').notNull(),
  fullName: text('full_name').notNull().unique(),
  description: text('description'),
  leadDiscordId: text('lead_discord_id'),
  status: text('status', {
    enum: ['active', 'inactive', 'maintained', 'done', 'in_development', 'archived', 'paused'],
  })
    .notNull()
    .default('active'),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
});

export type TrackedRepo = typeof trackedRepos.$inferSelect;
export type NewTrackedRepo = typeof trackedRepos.$inferInsert;

export const projectMembers = sqliteTable('project_members', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  repoId: integer('repo_id')
    .notNull()
    .references(() => trackedRepos.id, { onDelete: 'cascade' }),
  discordId: text('discord_id').notNull(),
  role: text('role').notNull().default('member'),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
});

export type ProjectMember = typeof projectMembers.$inferSelect;
export type NewProjectMember = typeof projectMembers.$inferInsert;
