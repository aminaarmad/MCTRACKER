export type UpstreamService = 'mcid' | 'hr-events' | 'devlb' | 'mc-status';

export interface UpstreamError {
  service: UpstreamService;
  status: number;
  code: string;
  message: string;
  retryable: boolean;
  details?: unknown;
}

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: UpstreamError };

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Creates a successful `ServiceResult`.
 */
export function ok<T>(data: T): ServiceResult<T> {
  return { ok: true, data };
}

/**
 * Creates a failed `ServiceResult` wrapping an `UpstreamError`.
 */
export function err<T = never>(error: UpstreamError): ServiceResult<T> {
  return { ok: false, error };
}
