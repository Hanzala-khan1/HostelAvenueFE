import { ImageResponse } from 'next/og';

import { BrandIconArt } from './brand-icon';

// App icons for the browser tab and the PWA manifest (/icon/192, /icon/512, /icon/maskable).
export function generateImageMetadata() {
  return [
    { id: '32', size: { width: 32, height: 32 }, contentType: 'image/png' },
    { id: '192', size: { width: 192, height: 192 }, contentType: 'image/png' },
    { id: '512', size: { width: 512, height: 512 }, contentType: 'image/png' },
    { id: 'maskable', size: { width: 512, height: 512 }, contentType: 'image/png' },
  ];
}

export default async function Icon({ id }: { id: Promise<string> | string }) {
  const key = await id;
  const size = key === '32' ? 32 : key === '192' ? 192 : 512;
  return new ImageResponse(<BrandIconArt size={size} padded={key === 'maskable'} />, {
    width: size,
    height: size,
  });
}
