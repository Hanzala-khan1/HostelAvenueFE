import { MapPin, Navigation } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import type { FinderCard } from '@/lib/api/types';
import { formatDistance, formatRent, localName } from '@/lib/utils/format';

import { FeaturedBadge, FreshnessLabel, GenderBadge, VerifiedBadge } from './badges';
import { FacilityIcon } from './facility-icon';
import { HostelPhoto } from './hostel-photo';
import { RoomTypeChips } from './room-type-summary';

/** Finder card (FR-59). Works in Server and Client Components. */
export function HostelCard({
  hostel,
  priority,
  from,
}: {
  hostel: FinderCard;
  priority?: boolean;
  /** Added as `?from=` so the hostel page can report the lead source (FR-70). */
  from?: 'finder' | 'map';
}) {
  const t = useTranslations();
  const locale = useLocale();
  const { seats } = hostel;

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface shadow-card transition-shadow duration-200 hover:shadow-raised">
      <div className="relative">
        <HostelPhoto
          url={hostel.coverPhoto?.url}
          alt={hostel.name}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="aspect-[16/10] transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transform-none"
        />
        <div className="absolute inset-x-3 top-3 flex flex-wrap gap-1.5">
          {hostel.featured && <FeaturedBadge />}
          <GenderBadge type={hostel.genderType} glass />
          {hostel.verified && <VerifiedBadge glass />}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="text-h4 text-fg">
            <Link
              href={{ pathname: `/h/${hostel.slug}`, query: from ? { from } : {} }}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-focus-within:underline"
            >
              {hostel.name}
            </Link>
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-small text-muted">
            <MapPin aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{localName(hostel.area, locale)}</span>
            {hostel.distanceMeters !== null && (
              <span className="ms-1 inline-flex shrink-0 items-center gap-0.5">
                <Navigation aria-hidden className="size-3" />
                <span className="ltr-nums">{formatDistance(hostel.distanceMeters, locale)}</span>
              </span>
            )}
          </p>
        </div>

        <div className="flex items-baseline justify-between gap-2 rounded-[var(--radius-control)] bg-subtle px-3 py-2">
          <p className="text-small">
            <span className="font-semibold text-seat-available-fg">
              {t('hostel.freeCount', { count: seats.available })}
            </span>
            {seats.nextMonth > 0 && (
              <span className="text-seat-next-fg">
                {' · '}
                {t('hostel.nextCount', { count: seats.nextMonth })}
              </span>
            )}
          </p>
          <p className="text-xs text-muted">{t('hostel.totalSeats', { count: seats.total })}</p>
        </div>

        {hostel.byRoomType.length > 0 && <RoomTypeChips types={hostel.byRoomType} />}

        {hostel.facilities.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label={t('hostel.facilitiesTitle')}>
            {hostel.facilities.map((f) => (
              <li
                key={f.code}
                className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs text-muted"
              >
                <FacilityIcon icon={f.icon} className="size-3.5" />
                {localName(f, locale)}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-border pt-3">
          <FreshnessLabel updatedAt={hostel.availabilityUpdatedAt} freshness={hostel.freshness} />
          {hostel.rent && (
            <p className="text-end text-xs text-muted">
              {t('hostel.from')}{' '}
              <span className="ltr-nums text-h4 text-fg">{formatRent(hostel.rent.min, locale)}</span>
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export function HostelCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface">
      <div className="aspect-[16/10] animate-pulse bg-subtle motion-reduce:animate-none" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-2/3 animate-pulse rounded bg-subtle" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-subtle" />
        <div className="h-10 animate-pulse rounded bg-subtle" />
        <div className="h-4 w-full animate-pulse rounded bg-subtle" />
      </div>
    </div>
  );
}
