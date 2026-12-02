import { env } from '../config/env.js';
import type { ServiceResult } from '../types/common.js';
import { fetchUpstream } from './http.js';

export interface LeaderboardParams {
  period?: 'month' | 'all' | 'custom';
  limit?: number;
  offset?: number;
  scope?: 'global' | 'dev';
  q?: string;
  from?: string;
  to?: string;
}

export interface LeaderboardResponse {
  org?: string;
  period?: string;
  entries?: unknown[];
  total?: number;
  [key: string]: unknown;
}

export interface LeaderboardMetaResponse {
  org?: string;
  weights?: Record<string, number>;
  snapshots?: unknown[];
  [key: string]: unknown;
}

const baseUrl = () => env.DEVLB_API_URL.replace(/\/+$/, '');

/**
 * Fetches contributor leaderboard data for the configured organization.
 */
export function getLeaderboard(
  params: LeaderboardParams = {},
  org: string = env.DEVLB_ORG,
): Promise<ServiceResult<LeaderboardResponse>> {
  const url = new URL(`${baseUrl()}/leaderboard/${encodeURIComponent(org)}`);

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  return fetchUpstream<LeaderboardResponse>('devlb', url.toString(), {
    method: 'GET',
  });
}

/**
 * Fetches organization metadata, score weights, and available snapshots from DevLeaderboard.
 */
export function getMeta(org: string = env.DEVLB_ORG): Promise<ServiceResult<LeaderboardMetaResponse>> {
  return fetchUpstream<LeaderboardMetaResponse>(
    'devlb',
    `${baseUrl()}/leaderboard/${encodeURIComponent(org)}/meta`,
    {
      method: 'GET',
    },
  );
}
