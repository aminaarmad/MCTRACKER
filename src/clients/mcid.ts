import { env } from '../config/env.js';
import type { ServiceResult } from '../types/common.js';
import { fetchUpstream } from './http.js';

export interface McidRole {
  id: string;
  name: string;
  color?: number;
  position?: number;
}

export interface McidMember {
  discordId: string;
  username?: string;
  displayName?: string;
  avatar?: string | null;
  roles: McidRole[];
  [key: string]: unknown;
}

export interface McidTokenResponse {
  token: string;
  expiresAt?: string;
  member?: McidMember;
  [key: string]: unknown;
}

export interface McidValidateResponse {
  valid: boolean;
  member?: McidMember;
  discordId?: string;
  roles?: McidRole[];
  [key: string]: unknown;
}

export interface McidPermissionsResponse {
  discordId: string;
  serverId: string;
  permissions: string[];
  sources?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface McidIdentity {
  discordId: string;
  provider: string;
  handle: string;
  username?: string;
  displayName?: string;
  avatar?: string | null;
  roles?: McidRole[];
  [key: string]: unknown;
}

export interface McidIdentitiesResponse {
  identities?: McidIdentity[];
  data?: McidIdentity[];
  [key: string]: unknown;
}

export interface McidMembersParams {
  query?: string;
  roleId?: string;
  page?: number;
  limit?: number;
  isClubMember?: boolean;
  isActive?: boolean;
}

export interface McidMembersResponse {
  members?: McidMember[];
  data?: McidMember[];
  total?: number;
  page?: number;
  limit?: number;
  [key: string]: unknown;
}

const SESSION_CACHE_TTL_MS = 15_000;
const sessionCache = new Map<string, { value: ServiceResult<McidValidateResponse>; expiresAt: number }>();

const baseUrl = () => env.MCID_API_URL.replace(/\/+$/, '');

const apiHeaders = (extra: Record<string, string> = {}): Record<string, string> => ({
  'X-API-Key': env.MCID_API_KEY,
  ...extra,
});

/**
 * Builds the MCID SSO authorization URL for browser redirect.
 */
export function getAuthorizeUrl(state: string): string {
  const url = new URL(`${baseUrl()}/auth/sso/authorize`);
  url.searchParams.set('client_id', env.MCID_CLIENT_ID);
  url.searchParams.set('redirect_uri', env.MCID_REDIRECT_URI);
  url.searchParams.set('server_id', env.MCID_SERVER_ID);
  url.searchParams.set('state', state);
  return url.toString();
}

/**
 * Exchanges a one-time MCID SSO code for a session token.
 */
export function exchangeCode(code: string): Promise<ServiceResult<McidTokenResponse>> {
  return fetchUpstream<McidTokenResponse>('mcid', `${baseUrl()}/auth/token`, {
    method: 'POST',
    headers: apiHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ code, clientId: env.MCID_CLIENT_ID }),
  });
}

/**
 * Validates an MCID session token and returns the member + live roles.
 * Uses a 15s in-memory TTL cache for valid sessions.
 */
export async function validateSession(token: string): Promise<ServiceResult<McidValidateResponse>> {
  const cached = sessionCache.get(token);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }
  if (cached) {
    sessionCache.delete(token);
  }

  const result = await fetchUpstream<McidValidateResponse>('mcid', `${baseUrl()}/auth/validate`, {
    method: 'POST',
    headers: apiHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ token }),
  });

  if (result.ok && result.data.valid === true) {
    sessionCache.set(token, {
      value: result,
      expiresAt: Date.now() + SESSION_CACHE_TTL_MS,
    });
  }

  return result;
}

/**
 * Revokes an MCID session token and evicts it from the session cache.
 */
export function logout(token: string): Promise<ServiceResult<unknown>> {
  sessionCache.delete(token);
  return fetchUpstream<unknown>('mcid', `${baseUrl()}/auth/logout`, {
    method: 'POST',
    headers: apiHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ token }),
  });
}

/**
 * Fetches a Discord member profile and roles from MCID.
 */
export function getMember(
  discordId: string,
  serverId: string = env.MCID_SERVER_ID,
): Promise<ServiceResult<McidMember>> {
  return fetchUpstream<McidMember>(
    'mcid',
    `${baseUrl()}/servers/${encodeURIComponent(serverId)}/members/${encodeURIComponent(discordId)}`,
    {
      method: 'GET',
      headers: apiHeaders(),
    },
  );
}

/**
 * Fetches effective permissions and sources for a Discord member from MCID.
 */
export function getMemberPermissions(
  discordId: string,
  serverId: string = env.MCID_SERVER_ID,
): Promise<ServiceResult<McidPermissionsResponse>> {
  return fetchUpstream<McidPermissionsResponse>(
    'mcid',
    `${baseUrl()}/servers/${encodeURIComponent(serverId)}/members/${encodeURIComponent(discordId)}/permissions`,
    {
      method: 'GET',
      headers: apiHeaders(),
    },
  );
}

/**
 * Fetches linked external identities (e.g. github) from MCID.
 */
export function getIdentities(
  provider: string = 'github',
  roleIds?: string[],
): Promise<ServiceResult<McidIdentitiesResponse>> {
  const url = new URL(`${baseUrl()}/identities`);
  url.searchParams.set('provider', provider);
  if (roleIds && roleIds.length > 0) {
    url.searchParams.set('roleIds', roleIds.join(','));
  }

  return fetchUpstream<McidIdentitiesResponse>('mcid', url.toString(), {
    method: 'GET',
    headers: apiHeaders(),
  });
}

/**
 * Fetches paginated server members from MCID.
 */
export function getMembers(
  params: McidMembersParams = {},
  serverId: string = env.MCID_SERVER_ID,
): Promise<ServiceResult<McidMembersResponse>> {
  const url = new URL(`${baseUrl()}/servers/${encodeURIComponent(serverId)}/members`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  return fetchUpstream<McidMembersResponse>('mcid', url.toString(), {
    method: 'GET',
    headers: apiHeaders(),
  });
}
