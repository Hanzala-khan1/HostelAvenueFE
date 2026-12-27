import { useTranslations } from 'next-intl';

import type { PublicSeat } from '@/lib/api/types';
import { cn } from '@/lib/utils/cn';

import { HostelPhoto } from './hostel-photo';

/** FR-19: a seat's own photos (bed, cupboard, window) as a swipeable strip (scroll-snap, no JS). */
export function SeatPhotos({ photos, seat }: { photos: PublicSeat['photos']; seat: string }) {
  const t = useTranslations('hostel');
  if (photos.length === 0) return null;
  return (
    <ul
      // Focusable, so the strip can be scrolled with the arrow keys.
      tabIndex={photos.length > 1 ? 0 : undefined}
      aria-label={t('seatPhotos', { seat, count: photos.length })}
      className="flex snap-x snap-mandatory gap-2 overflow-x-auto rounded-[var(--radius-control)] pb-1"
    >
      {photos.map((photo, i) => (
        <li
          key={photo.url}
          className={cn('shrink-0 snap-start', photos.length > 1 ? 'w-[85%]' : 'w-full')}
        >
          <figure>
            <HostelPhoto
              url={photo.url}
              alt={photo.caption ?? t('seatPhotoAlt', { seat, number: i + 1 })}
              sizes="(min-width: 640px) 430px, 85vw"
              className="aspect-[4/3] rounded-[var(--radius-control)]"
            />
            {photo.caption && (
              <figcaption aria-hidden className="text-muted mt-1 text-xs break-words">
                {photo.caption}
              </figcaption>
            )}
          </figure>
        </li>
      ))}
    </ul>
  );
}
