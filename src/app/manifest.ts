import type { MetadataRoute } from 'next';

/** PWA manifest — installable on the phone home screen (TECH_STACK §2.2). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Hostel Avenue',
    short_name: 'Hostel Avenue',
    description: 'Find a hostel seat in Islamabad & Rawalpindi — live seat availability and rent.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FAF8F4',
    theme_color: '#141D28',
    lang: 'en',
    dir: 'ltr',
    categories: ['lifestyle', 'travel', 'education'],
    icons: [
      { src: '/icon/192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon/512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon/maskable', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Find hostels', short_name: 'Hostels', url: '/hostels' },
      { name: 'My account', short_name: 'Account', url: '/account' },
    ],
  };
}
