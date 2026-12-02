import { z } from 'zod';

const urlOrDefault = (fallback: string) =>
  z.string().url().default(fallback);

export const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

  DATABASE_URL: z.string().min(1).default('./data/cheesomlette.db'),
  FRONTEND_URL: z.string().default(''),

  SESSION_SECRET: z
    .string()
    .min(16)
    .default('dev-session-secret-change-me-in-production'),

  // MCID (MicroClub Identity & Permissions)
  MCID_API_URL: urlOrDefault('http://localhost:3000/api'),
  MCID_CLIENT_ID: z.string().default(''),
  MCID_API_KEY: z.string().default(''),
  MCID_SERVER_ID: z.string().default(''),
  MCID_REDIRECT_URI: urlOrDefault('http://localhost:4000/api/auth/callback'),

  // HR-Events
  HR_EVENTS_API_URL: urlOrDefault('https://hr.164-68-103-224.sslip.io/api'),
  HR_EVENTS_API_KEY: z.string().default(''),

  // DevLeaderboard
  DEVLB_API_URL: urlOrDefault('https://leaderboard.164-68-103-224.sslip.io/api'),
  DEVLB_ORG: z.string().min(1).default('MicroClub-USTHB'),

  // mc-status
  MC_STATUS_URL: urlOrDefault('https://status.164-68-103-224.sslip.io'),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Parses and validates environment variables against `envSchema`.
 * Throws a descriptive error if required values are malformed.
 */
export function loadEnv(rawEnv: Record<string, string | undefined> = process.env): Env {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  return parsed.data;
}

export const env: Env = loadEnv();
