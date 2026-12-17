import 'server-only';

import { cookies } from 'next/headers';

import { serverEnv } from '@/config/env';

import { buildUrl, request, type Query } from './core';

/**
 * API client for Server Components and route handlers. Uses `API_INTERNAL_URL`.
 * - Public pages: pass `revalidate` / `tags` (ISR, TECH_STACK §4) and no cookies.
 * - `withSession: true` forwards the visitor's cookies (makes the page dynamic).
 */
interface ServerGetOptions {
  query?: Query;
  revalidate?: number | false;
  tags?: string[];
  withSession?: boolean;
}

export async function serverGet<T>(path: string, options: ServerGetOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.withSession) {
    headers.Cookie = (await cookies()).toString();
  }
  return request<T>(buildUrl(serverEnv().apiInternalUrl, path, options.query), {
    method: 'GET',
    headers,
    ...(options.withSession
      ? { cache: 'no-store' }
      : { next: { revalidate: options.revalidate ?? 60, tags: options.tags } }),
  });
}
