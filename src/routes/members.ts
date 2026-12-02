import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import * as devlb from '../clients/devleaderboard.js';
import * as mcid from '../clients/mcid.js';
import { env } from '../config/env.js';

const membersQuerySchema = z.object({
  query: z.string().optional(),
  roleId: z.string().optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
  isClubMember: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

const githubMembersQuerySchema = z.object({
  period: z.enum(['month', 'all', 'custom']).default('month'),
  roleIds: z.string().optional(),
});

export const membersRoutes: FastifyPluginAsync = async (app) => {
  app.get('/members', async (request, reply) => {
    const parsed = membersQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Invalid query parameters',
        issues: parsed.error.issues,
      });
    }

    const result = await mcid.getMembers(parsed.data);
    if (!result.ok) {
      return reply.code(result.error.status).send({ error: result.error });
    }

    return result.data;
  });

  app.get('/members/github', async (request, reply) => {
    const parsed = githubMembersQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Invalid query parameters',
        issues: parsed.error.issues,
      });
    }

    const roleIds = parsed.data.roleIds
      ? parsed.data.roleIds
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    const [identitiesResult, leaderboardResult] = await Promise.all([
      mcid.getIdentities('github', roleIds),
      devlb.getLeaderboard({ period: parsed.data.period, limit: 200 }),
    ]);

    if (!identitiesResult.ok) {
      return reply.code(identitiesResult.error.status).send({ error: identitiesResult.error });
    }
    if (!leaderboardResult.ok) {
      return reply.code(leaderboardResult.error.status).send({ error: leaderboardResult.error });
    }

    const identities = identitiesResult.data.identities ?? identitiesResult.data.data ?? [];
    const entries = (leaderboardResult.data.entries ?? []) as Array<Record<string, unknown>>;

    const leaderboardByLogin = new Map<string, Record<string, unknown>>();
    for (const entry of entries) {
      const login = typeof entry.login === 'string' ? entry.login.toLowerCase() : null;
      if (login) {
        leaderboardByLogin.set(login, entry);
      }
    }

    const members = identities.map((identity) => {
      const handleKey = typeof identity.handle === 'string' ? identity.handle.toLowerCase() : '';
      const leaderboard = handleKey ? (leaderboardByLogin.get(handleKey) ?? null) : null;
      return {
        ...identity,
        leaderboard,
      };
    });

    return {
      org: leaderboardResult.data.org ?? env.DEVLB_ORG,
      period: parsed.data.period,
      count: members.length,
      members,
    };
  });
};
