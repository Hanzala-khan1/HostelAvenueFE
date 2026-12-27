import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';

import { serverEnv } from '@/config/env';
import { routing } from '@/i18n/routing';
import { PLANS_TAG } from '@/lib/api/endpoints/public';

/**
 * On-demand ISR, called by the API after a hostel's public data or the plan prices change (TECH_STACK §4):
 * `POST /api/revalidate`, `Authorization: Bearer <REVALIDATE_SECRET>`, body
 * `{ "paths": ["/h/<slug>", …] }` (1–100 locale-less paths). Any 2xx = done.
 */
const bodySchema = z.object({
  paths: z
    .array(
      z
        .string()
        .regex(/^\/[A-Za-z0-9\-_/]*$/)
        .max(300),
    )
    .min(1)
    .max(100),
});

function authorized(request: NextRequest): boolean {
  const header = request.headers.get('authorization') ?? '';
  const expected = `Bearer ${serverEnv().revalidateSecret}`;
  if (header.length !== expected.length) return false;
  // Constant-time compare.
  let diff = 0;
  for (let i = 0; i < header.length; i++) diff |= header.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ code: 'UNAUTHENTICATED' }, { status: 401 });
  }
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR' }, { status: 400 });
  }

  for (const path of parsed.data.paths) {
    const hostel = /^\/h\/([^/]+)$/.exec(path);
    if (hostel?.[1]) revalidateTag(`hostel:${hostel[1]}`);
    if (path === '/') revalidateTag(PLANS_TAG);
    for (const locale of routing.locales) revalidatePath(`/${locale}${path === '/' ? '' : path}`);
  }
  revalidateTag('finder');
  return NextResponse.json({ revalidated: parsed.data.paths.length });
}
