import { and, desc, eq, inArray } from 'drizzle-orm';
import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import * as devlb from '../clients/devleaderboard.js';
import { env } from '../config/env.js';
import { db } from '../db/index.js';
import { projectMembers, trackedRepos, type ProjectMember } from '../db/schema.js';

const repoStatusEnum = z.enum([
  'active',
  'inactive',
  'maintained',
  'done',
  'in_development',
  'archived',
  'paused',
]);

const listReposQuerySchema = z.object({
  status: repoStatusEnum.optional(),
  org: z.string().min(1).optional(),
});

const createRepoBodySchema = z.object({
  org: z.string().min(1).default(env.DEVLB_ORG),
  name: z.string().min(1),
  fullName: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  leadDiscordId: z.string().min(1).nullable().optional(),
  status: repoStatusEnum.default('active'),
});

const updateRepoBodySchema = z
  .object({
    org: z.string().min(1).optional(),
    name: z.string().min(1).optional(),
    fullName: z.string().min(1).optional(),
    description: z.string().nullable().optional(),
    leadDiscordId: z.string().min(1).nullable().optional(),
    status: repoStatusEnum.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const idParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const memberParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
  discordId: z.string().min(1),
});

const addMemberBodySchema = z.object({
  discordId: z.string().min(1),
  role: z.string().min(1).default('member'),
});

const activityQuerySchema = z.object({
  org: z.string().min(1).optional(),
  period: z.enum(['month', 'all', 'custom']).optional(),
  limit: z.coerce.number().int().positive().max(200).optional(),
  offset: z.coerce.number().int().min(0).optional(),
  scope: z.enum(['global', 'dev']).optional(),
  q: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

function isSqliteUniqueError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === 'SQLITE_CONSTRAINT_UNIQUE'
  );
}

export const reposRoutes: FastifyPluginAsync = async (app) => {
  app.get('/repos/activity', async (request, reply) => {
    const parsed = activityQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Invalid activity query parameters',
        issues: parsed.error.issues,
      });
    }

    const { org, ...params } = parsed.data;
    const result = await devlb.getLeaderboard(params, org);
    if (!result.ok) {
      return reply.code(result.error.status).send({ error: result.error });
    }

    return result.data;
  });

  app.get('/repos', async (request, reply) => {
    const parsed = listReposQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Invalid query parameters',
        issues: parsed.error.issues,
      });
    }

    const conditions = [];
    if (parsed.data.status) {
      conditions.push(eq(trackedRepos.status, parsed.data.status));
    }
    if (parsed.data.org) {
      conditions.push(eq(trackedRepos.org, parsed.data.org));
    }

    const repos = await db
      .select()
      .from(trackedRepos)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(trackedRepos.createdAt), desc(trackedRepos.id));

    const repoIds = repos.map((r) => r.id);
    const membersByRepo = new Map<number, ProjectMember[]>();
    if (repoIds.length > 0) {
      const allMembers = await db
        .select()
        .from(projectMembers)
        .where(inArray(projectMembers.repoId, repoIds));
      for (const m of allMembers) {
        const list = membersByRepo.get(m.repoId) ?? [];
        list.push(m);
        membersByRepo.set(m.repoId, list);
      }
    }

    const items = repos.map((repo) => ({
      ...repo,
      members: membersByRepo.get(repo.id) ?? [],
    }));

    return { items };
  });

  app.post('/repos', async (request, reply) => {
    const parsed = createRepoBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Invalid request body',
        issues: parsed.error.issues,
      });
    }

    const { org, name, description, leadDiscordId, status } = parsed.data;
    const fullName = parsed.data.fullName ?? `${org}/${name}`;

    try {
      const [created] = await db
        .insert(trackedRepos)
        .values({
          org,
          name,
          fullName,
          description: description ?? null,
          leadDiscordId: leadDiscordId ?? null,
          status,
        })
        .returning();

      return reply.code(201).send(created);
    } catch (error) {
      if (isSqliteUniqueError(error)) {
        return reply.code(409).send({ error: `Repository "${fullName}" is already tracked` });
      }
      throw error;
    }
  });

  app.get('/repos/:id', async (request, reply) => {
    const parsed = idParamsSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid repository id' });
    }

    const [repo] = await db
      .select()
      .from(trackedRepos)
      .where(eq(trackedRepos.id, parsed.data.id))
      .limit(1);

    if (!repo) {
      return reply.code(404).send({ error: 'Repository not found' });
    }

    const members = await db
      .select()
      .from(projectMembers)
      .where(eq(projectMembers.repoId, repo.id));

    return { ...repo, members };
  });

  app.patch('/repos/:id', async (request, reply) => {
    const paramsParsed = idParamsSchema.safeParse(request.params);
    if (!paramsParsed.success) {
      return reply.code(400).send({ error: 'Invalid repository id' });
    }

    const bodyParsed = updateRepoBodySchema.safeParse(request.body);
    if (!bodyParsed.success) {
      return reply.code(400).send({
        error: 'Invalid request body',
        issues: bodyParsed.error.issues,
      });
    }

    try {
      const [updated] = await db
        .update(trackedRepos)
        .set(bodyParsed.data)
        .where(eq(trackedRepos.id, paramsParsed.data.id))
        .returning();

      if (!updated) {
        return reply.code(404).send({ error: 'Repository not found' });
      }

      return updated;
    } catch (error) {
      if (isSqliteUniqueError(error)) {
        return reply.code(409).send({ error: 'Repository fullName already exists' });
      }
      throw error;
    }
  });

  app.delete('/repos/:id', async (request, reply) => {
    const parsed = idParamsSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid repository id' });
    }

    const [deleted] = await db
      .delete(trackedRepos)
      .where(eq(trackedRepos.id, parsed.data.id))
      .returning();

    if (!deleted) {
      return reply.code(404).send({ error: 'Repository not found' });
    }

    return { deleted: true, id: deleted.id };
  });

  app.get('/repos/:id/members', async (request, reply) => {
    const parsed = idParamsSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid repository id' });
    }

    const [repo] = await db
      .select()
      .from(trackedRepos)
      .where(eq(trackedRepos.id, parsed.data.id))
      .limit(1);

    if (!repo) {
      return reply.code(404).send({ error: 'Repository not found' });
    }

    const members = await db
      .select()
      .from(projectMembers)
      .where(eq(projectMembers.repoId, repo.id));

    return { repoId: repo.id, members };
  });

  app.post('/repos/:id/members', async (request, reply) => {
    const paramsParsed = idParamsSchema.safeParse(request.params);
    if (!paramsParsed.success) {
      return reply.code(400).send({ error: 'Invalid repository id' });
    }

    const bodyParsed = addMemberBodySchema.safeParse(request.body);
    if (!bodyParsed.success) {
      return reply.code(400).send({
        error: 'Invalid request body',
        issues: bodyParsed.error.issues,
      });
    }

    const [repo] = await db
      .select()
      .from(trackedRepos)
      .where(eq(trackedRepos.id, paramsParsed.data.id))
      .limit(1);

    if (!repo) {
      return reply.code(404).send({ error: 'Repository not found' });
    }

    const [created] = await db
      .insert(projectMembers)
      .values({
        repoId: repo.id,
        discordId: bodyParsed.data.discordId,
        role: bodyParsed.data.role,
      })
      .returning();

    return reply.code(201).send(created);
  });

  app.delete('/repos/:id/members/:discordId', async (request, reply) => {
    const parsed = memberParamsSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid parameters' });
    }

    const deleted = await db
      .delete(projectMembers)
      .where(
        and(
          eq(projectMembers.repoId, parsed.data.id),
          eq(projectMembers.discordId, parsed.data.discordId),
        ),
      )
      .returning();

    if (deleted.length === 0) {
      return reply.code(404).send({ error: 'Member not found in repository' });
    }

    return { deleted: true, repoId: parsed.data.id, discordId: parsed.data.discordId };
  });
};
