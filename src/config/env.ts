import { z } from 'zod';

/**
 * The ONLY file that reads `process.env` (TECH_STACK §13.7; ESLint enforces it).
 *
 * - `publicEnv` is safe everywhere. `NEXT_PUBLIC_*` values must be referenced literally so Next.js
 *   can inline them into the browser bundle.
 * - `serverEnv()` is for Server Components and route handlers only.
 */

const csv = z
  .string()
  .default('')
  .transform((value) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  );

const optionalText = z
  .string()
  .default('')
  .transform((value) => value.trim() || null);

const publicSchema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_DASHBOARD_URL: z.url(),
  NEXT_PUBLIC_SUPPORT_WHATSAPP: z
    .string()
    .regex(/^\d*$/, 'Digits only incl. country code, e.g. 923001234567')
    .default('')
    .transform((value) => value || null),
  NEXT_PUBLIC_CONTACT_NAME: optionalText,
  NEXT_PUBLIC_CONTACT_PHONE: optionalText,
  NEXT_PUBLIC_TERMS_VERSION: z.string().min(1).default('1'),
  NEXT_PUBLIC_IMAGE_HOSTS: csv,
  NEXT_PUBLIC_MAP_TILE_URL: z
    .string()
    .min(1)
    .default('https://tile.openstreetmap.org/{z}/{x}/{y}.png'),
});

const serverSchema = z.object({
  API_INTERNAL_URL: z.url(),
  REVALIDATE_SECRET: z.string().min(16),
});

const parsed = publicSchema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_DASHBOARD_URL: process.env.NEXT_PUBLIC_DASHBOARD_URL,
  NEXT_PUBLIC_SUPPORT_WHATSAPP: process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP,
  NEXT_PUBLIC_CONTACT_NAME: process.env.NEXT_PUBLIC_CONTACT_NAME,
  NEXT_PUBLIC_CONTACT_PHONE: process.env.NEXT_PUBLIC_CONTACT_PHONE,
  NEXT_PUBLIC_TERMS_VERSION: process.env.NEXT_PUBLIC_TERMS_VERSION,
  NEXT_PUBLIC_IMAGE_HOSTS: process.env.NEXT_PUBLIC_IMAGE_HOSTS,
  NEXT_PUBLIC_MAP_TILE_URL: process.env.NEXT_PUBLIC_MAP_TILE_URL,
});

const trimSlash = (url: string) => url.replace(/\/$/, '');

export const publicEnv = {
  apiUrl: trimSlash(parsed.NEXT_PUBLIC_API_URL),
  siteUrl: trimSlash(parsed.NEXT_PUBLIC_SITE_URL),
  dashboardUrl: trimSlash(parsed.NEXT_PUBLIC_DASHBOARD_URL),
  supportWhatsapp: parsed.NEXT_PUBLIC_SUPPORT_WHATSAPP,
  contactName: parsed.NEXT_PUBLIC_CONTACT_NAME,
  contactPhone: parsed.NEXT_PUBLIC_CONTACT_PHONE,
  termsVersion: parsed.NEXT_PUBLIC_TERMS_VERSION,
  imageHosts: parsed.NEXT_PUBLIC_IMAGE_HOSTS,
  mapTileUrl: parsed.NEXT_PUBLIC_MAP_TILE_URL,
} as const;

let cachedServer: { apiInternalUrl: string; revalidateSecret: string } | null = null;

export function serverEnv() {
  if (typeof window !== 'undefined') {
    throw new Error('serverEnv() must not be called in the browser');
  }
  if (!cachedServer) {
    const server = serverSchema.parse({
      API_INTERNAL_URL: process.env.API_INTERNAL_URL,
      REVALIDATE_SECRET: process.env.REVALIDATE_SECRET,
    });
    cachedServer = {
      apiInternalUrl: trimSlash(server.API_INTERNAL_URL),
      revalidateSecret: server.REVALIDATE_SECRET,
    };
  }
  return cachedServer;
}
