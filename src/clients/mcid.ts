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
 */
export function validateSession(token: string): Promise<ServiceResult<McidValidateResponse>> {
  return fetchUpstream<McidValidateResponse>('mcid', `${baseUrl()}/auth/validate`, {
    method: 'POST',
    headers: apiHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ token }),
  });
}

/**
 * Revokes an MCID session token.
 */
export function logout(token: string): Promise<ServiceResult<unknown>> {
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
