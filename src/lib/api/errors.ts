import type { ApiErrorBody, ErrorCode } from './types';

/** Every non-2xx API response becomes an ApiError (body shape: TECH_STACK §8). */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode | 'NETWORK_ERROR';
  readonly details: unknown;
  readonly requestId: string | null;

  constructor(status: number, body: Partial<ApiErrorBody> | null, fallbackMessage: string) {
    super(body?.message ?? fallbackMessage);
    this.name = 'ApiError';
    this.status = status;
    this.code = body?.code ?? (status === 0 ? 'NETWORK_ERROR' : 'INTERNAL_ERROR');
    this.details = body?.details;
    this.requestId = body?.requestId ?? null;
  }

  /** `400 VALIDATION_ERROR` → `{ fieldPath: message }` for the form (APPLICATION_FLOWS §0.2). */
  fieldErrors(): Record<string, string> {
    if (this.code !== 'VALIDATION_ERROR' || !Array.isArray(this.details)) return {};
    const out: Record<string, string> = {};
    for (const item of this.details as { path?: unknown; message?: unknown }[]) {
      if (typeof item.path === 'string' && typeof item.message === 'string') {
        out[item.path] = item.message;
      }
    }
    return out;
  }
}

export function isApiError(error: unknown, code?: ApiError['code']): error is ApiError {
  return error instanceof ApiError && (code === undefined || error.code === code);
}
