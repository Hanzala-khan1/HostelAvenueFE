import { Images } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { PublicHostel } from '@/lib/api/types';
import { cn } from '@/lib/utils/cn';

import { HostelPhoto } from './hostel-photo';

/**
 * Mobile: swipeable strip (CSS scroll-snap, no JS). Desktop: large cover + 4-photo mosaic.
 */
export function PhotoGallery({ photos, name }: { photos: PublicHostel['photos']; name: string }) {
  const t = useTranslations('hostel');
  if (photos.length === 0) {
    return (
      <HostelPhoto
        url={null}
        alt={name}
        sizes="100vw"
        className="aspect-[16/9] rounded-[var(--radius-card)] sm:aspect-[21/8]"
      />
    );
  }
  const [cover, ...rest] = photos;
  const mosaic = rest.slice(0, 4);

  return (
    <div className="relative">
      {/* Mobile strip */}
      <ul
        className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:hidden"
        aria-label={t('photos', { count: photos.length })}
      >
        {photos.map((photo, i) => (
          <li key={photo.url} className="w-[88%] shrink-0 snap-center">
            <HostelPhoto
              url={photo.url}
              alt={photo.caption ?? `${name} — ${i + 1}`}
              sizes="88vw"
              priority={i === 0}
              className="aspect-[4/3] rounded-[var(--radius-card)]"
            />
          </li>
        ))}
      </ul>

      {/* Desktop mosaic */}
      <div
        className={cn(
          'hidden gap-2 overflow-hidden rounded-[var(--radius-card)] sm:grid',
          mosaic.length ? 'grid-cols-4 grid-rows-2' : 'grid-cols-1',
        )}
        style={{ height: 'clamp(18rem, 38vw, 26rem)' }}
      >
        <HostelPhoto
          url={cover?.url}
          alt={cover?.caption ?? name}
          sizes="(min-width: 1024px) 600px, 50vw"
          priority
          className={cn('h-full', mosaic.length && 'col-span-2 row-span-2')}
        />
        {mosaic.map((photo, i) => (
          <HostelPhoto
            key={photo.url}
            url={photo.url}
            alt={photo.caption ?? `${name} — ${i + 2}`}
            sizes="25vw"
            className={cn('h-full', mosaic.length < 3 && 'row-span-2', mosaic.length === 3 && i === 2 && 'col-span-2')}
          />
        ))}
      </div>

      {photos.length > 1 && (
        <span className="pointer-events-none absolute end-3 bottom-3 hidden items-center gap-1.5 rounded-full bg-slate-950/65 px-3 py-1 text-xs font-medium text-white backdrop-blur sm:inline-flex">
          <Images aria-hidden className="size-3.5" />
          <span className="ltr-nums">{photos.length}</span>
        </span>
      )}
    </div>
  );
}
