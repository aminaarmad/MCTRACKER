import crypto from 'node:crypto';
import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import * as mcid from '../clients/mcid.js';
import { env } from '../config/env.js';

export const SESSION_COOKIE_NAME = 'cheesomlette_session';
const OAUTH_STATE_COOKIE_NAME = 'mcid_oauth_state';

const callbackQuerySchema = z.object({
  code: z.string().min(1, 'Missing authorization code'),
  state: z.string().optional(),
});

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: env.NODE_ENV === 'production',
  path: '/',
});

/**
 * Validates the current request's session cookie against MCID.
 * Sends an HTTP error response and returns `null` when unauthenticated or invalid.
 */
export async function requireMcidSession(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<mcid.McidValidateResponse | null> {
  const token = request.cookies[SESSION_COOKIE_NAME];
  if (!token) {
    reply.code(401).send({ error: 'Not authenticated' });
    return null;
  }

  const result = await mcid.validateSession(token);
  if (!result.ok) {
    reply.code(result.error.status).send({ error: result.error });
    return null;
  }

  if (!result.data.valid) {
    reply.code(401).send({ error: 'Invalid or expired session' });
    return null;
  }

  return result.data;
}

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.get('/auth/login', async (_request, reply) => {
    const state = crypto.randomUUID();
    reply.setCookie(OAUTH_STATE_COOKIE_NAME, state, {
      ...cookieOptions(),
      maxAge: 300,
    });
    return reply.redirect(mcid.getAuthorizeUrl(state));
  });

  app.get('/auth/callback', async (request, reply) => {
    const parsed = callbackQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Invalid callback parameters',
        issues: parsed.error.issues,
      });
    }

    const expectedState = request.cookies[OAUTH_STATE_COOKIE_NAME];
    if (expectedState && parsed.data.state !== expectedState) {
      return reply.code(400).send({ error: 'Invalid OAuth state' });
    }
    reply.clearCookie(OAUTH_STATE_COOKIE_NAME, { path: '/' });

    const result = await mcid.exchangeCode(parsed.data.code);
    if (!result.ok) {
      return reply.code(result.error.status).send({ error: result.error });
    }

    reply.setCookie(SESSION_COOKIE_NAME, result.data.token, cookieOptions());
    return {
      authenticated: true,
      member: result.data.member ?? null,
    };
  });

  app.post('/auth/logout', async (request, reply) => {
    const token = request.cookies[SESSION_COOKIE_NAME];
    if (token) {
      await mcid.logout(token);
    }
    reply.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    return { authenticated: false };
  });

  app.get('/auth/me', async (request, reply) => {
    const session = await requireMcidSession(request, reply);
    if (!session) {
      return;
    }

    return {
      authenticated: true,
      discordId: session.discordId ?? session.member?.discordId ?? null,
      member: session.member ?? null,
      roles: session.roles ?? session.member?.roles ?? [],
    };
  });
};
