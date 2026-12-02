import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const trackedRepos = sqliteTable('tracked_repos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  org: text('org').notNull(),
  name: text('name').notNull(),
  fullName: text('full_name').notNull().unique(),
  description: text('description'),
  leadDiscordId: text('lead_discord_id'),
  status: text('status', { enum: ['active', 'archived', 'paused'] })
    .notNull()
    .default('active'),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
});

export type TrackedRepo = typeof trackedRepos.$inferSelect;
export type NewTrackedRepo = typeof trackedRepos.$inferInsert;
