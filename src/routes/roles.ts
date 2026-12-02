import type { FastifyPluginAsync, FastifyReply } from 'fastify';
import { z } from 'zod';
import * as mcid from '../clients/mcid.js';
import { requireMcidSession } from './auth.js';

const paramsSchema = z.object({
  discordId: z.string().min(1, 'discordId is required'),
});

async function fetchMemberRolesAndPermissions(
  discordId: string,
  reply: FastifyReply,
) {
  const [memberResult, permsResult] = await Promise.all([
    mcid.getMember(discordId),
    mcid.getMemberPermissions(discordId),
  ]);

  if (!memberResult.ok) {
    return reply.code(memberResult.error.status).send({ error: memberResult.error });
  }
  if (!permsResult.ok) {
    return reply.code(permsResult.error.status).send({ error: permsResult.error });
  }

  return {
    discordId,
    member: memberResult.data,
    roles: memberResult.data.roles ?? [],
    permissions: permsResult.data.permissions ?? [],
    sources: permsResult.data.sources,
  };
}

export const rolesRoutes: FastifyPluginAsync = async (app) => {
  app.get('/roles/me', async (request, reply) => {
    const session = await requireMcidSession(request, reply);
    if (!session) {
      return;
    }

    const discordId = session.discordId ?? session.member?.discordId;
    if (!discordId) {
      return reply.code(400).send({ error: 'Session does not include a discordId' });
    }

    return fetchMemberRolesAndPermissions(discordId, reply);
  });

  app.get('/roles/:discordId', async (request, reply) => {
    const parsed = paramsSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Invalid discordId parameter',
        issues: parsed.error.issues,
      });
    }

    return fetchMemberRolesAndPermissions(parsed.data.discordId, reply);
  });
};
