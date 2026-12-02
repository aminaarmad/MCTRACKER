import { err, ok, type ServiceResult, type UpstreamService } from '../types/common.js';

/**
 * Performs a JSON HTTP request against an upstream service and normalizes
 * network or non-2xx responses into a `ServiceResult<T>`.
 */
export async function fetchUpstream<T>(
  service: UpstreamService,
  url: string,
  init: RequestInit = {},
): Promise<ServiceResult<T>> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    return err({
      service,
      status: 502,
      code: 'UPSTREAM_UNREACHABLE',
      message: error instanceof Error ? error.message : 'Upstream request failed',
      retryable: true,
    });
  }

  const text = await response.text();
  let parsed: unknown = undefined;
  if (text.length > 0) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }

  if (!response.ok) {
    const body = typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
    return err({
      service,
      status: response.status,
      code: typeof body.code === 'string' ? body.code : 'UPSTREAM_ERROR',
      message:
        typeof body.message === 'string'
          ? body.message
          : response.statusText || `Upstream returned ${response.status}`,
      retryable: response.status >= 500 || response.status === 429,
      details: parsed,
    });
  }

  return ok(parsed as T);
}
