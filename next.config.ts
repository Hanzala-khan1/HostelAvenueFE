import withSerwistInit from '@serwist/next';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import { publicEnv } from './src/config/env';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

// PWA (Serwist): service worker only in production builds.
const withSerwist = withSerwistInit({
  swSrc: 'src/sw.ts',
  swDest: 'public/sw.js',
  disable: process.env.NODE_ENV !== 'production', // eslint-disable-line no-restricted-properties -- build-tool flag, not app config
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Hostel photos come from the R2 public CDN (TECH_STACK §2.5); already WebP.
    remotePatterns: publicEnv.imageHosts.map((hostname) => ({ protocol: 'https', hostname })),
    formats: ['image/webp'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
        ],
      },
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ];
  },
};

export default withSerwist(withNextIntl(nextConfig));
