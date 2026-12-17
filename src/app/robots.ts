import type { MetadataRoute } from 'next';

import { publicEnv } from '@/config/env';

// APPLICATION_FLOWS FR-69: keep private / session pages out of search engines.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/*/account', '/*/login', '/*/signup', '/*/forgot-password', '/*/reset-password'],
      },
    ],
    sitemap: `${publicEnv.siteUrl}/sitemap.xml`,
    host: publicEnv.siteUrl,
  };
}
