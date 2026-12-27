import type { MetadataRoute } from 'next';

import { publicEnv } from '@/config/env';
import { getHostelCities, searchHostels } from '@/lib/api/endpoints/public';

export const revalidate = 3600;

const MAX_PAGES_PER_CITY = 25; // × 50 hostels per page

/** Static pages + every listed hostel page. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => `${publicEnv.siteUrl}${path}`;
  const pages: MetadataRoute.Sitemap = [
    { url: url('/'), changeFrequency: 'weekly', priority: 1 },
    { url: url('/hostels'), changeFrequency: 'daily', priority: 0.9 },
    { url: url('/privacy'), changeFrequency: 'yearly', priority: 0.2 },
    { url: url('/terms'), changeFrequency: 'yearly', priority: 0.2 },
  ];

  try {
    for (const city of await getHostelCities()) {
      let cursor: string | undefined;
      for (let i = 0; i < MAX_PAGES_PER_CITY; i++) {
        const page = await searchHostels({ city: city.slug, limit: 50, cursor });
        for (const h of page.data) {
          pages.push({
            url: url(`/h/${h.slug}`),
            lastModified: h.availabilityUpdatedAt ?? undefined,
            changeFrequency: 'daily',
            priority: 0.8,
          });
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
