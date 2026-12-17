import type { MetadataRoute } from 'next';

import { publicEnv } from '@/config/env';
import { routing } from '@/i18n/routing';
import { getCities, searchHostels } from '@/lib/api/endpoints/public';

export const revalidate = 3600;

const MAX_PAGES_PER_CITY = 25; // 25 × 50 hostels per city is plenty for now

/** Static pages + every listed hostel page, in both locales with hreflang alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string, locale: string) => `${publicEnv.siteUrl}/${locale}${path}`;
  const entry = (path: string, extra: Partial<MetadataRoute.Sitemap[number]> = {}) =>
    routing.locales.map((locale) => ({
      url: url(path, locale),
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, url(path, l)])),
      },
      ...extra,
    }));

  const pages: MetadataRoute.Sitemap = [
    ...entry('', { changeFrequency: 'weekly', priority: 1 }),
    ...entry('/hostels', { changeFrequency: 'daily', priority: 0.9 }),
    ...entry('/privacy', { changeFrequency: 'yearly', priority: 0.2 }),
    ...entry('/terms', { changeFrequency: 'yearly', priority: 0.2 }),
  ];

  try {
    const cities = await getCities();
    for (const city of cities) {
      let cursor: string | undefined;
      for (let i = 0; i < MAX_PAGES_PER_CITY; i++) {
        const page = await searchHostels({ city: city.slug, limit: 50, cursor });
        for (const h of page.data) {
          pages.push(
            ...entry(`/h/${h.slug}`, {
              lastModified: h.availabilityUpdatedAt ?? undefined,
              changeFrequency: 'daily',
              priority: 0.8,
            }),
          );
        }
        if (!page.nextCursor) break;
        cursor = page.nextCursor;
      }
    }
  } catch {
    // API unavailable: serve the static part; ISR retries within the hour.
  }
  return pages;
}
