import { GraduationCap, TrainFront } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import type { PublicHostel } from '@/lib/api/types';
import { formatDistance, localName } from '@/lib/utils/format';

/**
 * FR-13: nearest universities and metro stations, in the API's order (nearest first). Each one
 * links to the finder, filtered to hostels near it.
 */
export function NearbyLandmarks({
  landmarks,
  citySlug,
}: {
  landmarks: PublicHostel['landmarks'];
  citySlug: string;
}) {
  const t = useTranslations('hostel');
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {landmarks.map(({ type, distanceMeters, landmark }) => {
        const isUniversity = type === 'UNIVERSITY';
        const Icon = isUniversity ? GraduationCap : TrainFront;
        return (
          <li key={landmark.id}>
            <Link
              href={{
                pathname: '/hostels',
                query: { city: citySlug, [isUniversity ? 'university' : 'metro']: landmark.slug },
              }}
              className="border-border bg-surface text-small hover:bg-subtle flex h-full items-center gap-2.5 rounded-[var(--radius-control)] border px-3 py-2.5 transition-colors"
            >
              <span className="bg-night text-accent grid size-9 shrink-0 place-items-center rounded-[var(--radius-control)]">
                <Icon aria-hidden className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium break-words">{localName(landmark)}</span>
                <span className="text-muted block text-xs">
                  {isUniversity ? t('university') : t('metroStation')}
                </span>
              </span>
              <span className="ltr-nums shrink-0 font-medium">
                {formatDistance(distanceMeters)}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
