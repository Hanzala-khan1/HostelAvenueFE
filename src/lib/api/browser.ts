'use client';

import { publicEnv } from '@/config/env';

import { buildUrl, request, type Query } from './core';
import { ApiError } from './errors';

/**
 * The single API client for Client Components (TECH_STACK §4, §13.7).
 * - Cookies (`ha_at`, `ha_rt`) are httpOnly on the API domain → `credentials: 'include'`.
 * - Every mutation sends `Content-Type: application/json` (the API's CSRF guard needs it).
 * - On 401: one silent `POST /auth/refresh`, then the request is retried once. Only one refresh
 *   runs at a time — parallel refreshes with the same token revoke the session (TECH_STACK §3.1).
 */

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

interface Options {
  query?: Query;
  body?: unknown;
  signal?: AbortSignal;
  /** Do not try a refresh on 401 (auth endpoints themselves). */
  skipRefresh?: boolean;
  /** Let the request finish after the page is left (small tracking calls only). */
  keepalive?: boolean;
}

let refreshing: Promise<boolean> | null = null;

function refreshSession(): Promise<boolean> {
  refreshing ??= request<unknown>(buildUrl(publicEnv.apiUrl, '/auth/refresh'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  })
    .then(() => true)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

async function call<T>(method: Method, path: string, options: Options = {}): Promise<T> {
  const init: RequestInit = {
    method,
    credentials: 'include',
    signal: options.signal,
    keepalive: options.keepalive,
    headers:
      method === 'GET' ? { Accept: 'application/json' } : { 'Content-Type': 'application/json' },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  };
  const url = buildUrl(publicEnv.apiUrl, path, options.query);
  try {
    return await request<T>(url, init);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && !options.skipRefresh) {
      if (await refreshSession()) return request<T>(url, init);
    }
    throw error;
  }
}

export const api = {
  get: <T>(path: string, options?: Omit<Options, 'body'>) => call<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: Options) =>
    call<T>('POST', path, { ...options, body: body ?? {} }),
  patch: <T>(path: string, body?: unknown, options?: Options) =>
    call<T>('PATCH', path, { ...options, body: body ?? {} }),
  delete: <T>(path: string, body?: unknown, options?: Options) =>
    call<T>('DELETE', path, { ...options, body }),
};
