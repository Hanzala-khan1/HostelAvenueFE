import { ArrowRight, MapPin, Navigation } from 'lucide-react';
import { useTranslations } from 'next-intl';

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
  const { seats } = hostel;

  return (
    <article className="group bg-surface ring-border hover:shadow-raised relative flex w-full flex-col overflow-hidden rounded-[var(--radius-card)] ring-1 transition-shadow duration-500">
      <div className="relative overflow-hidden">
        <HostelPhoto
          url={hostel.coverPhoto?.url}
          alt={hostel.name}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="aspect-[4/3] transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transform-none"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[rgb(16_28_44/0.75)] to-transparent"
        />
        <div className="absolute inset-x-3 top-3 flex flex-wrap gap-1.5">
          {hostel.featured && <FeaturedBadge />}
          <GenderBadge type={hostel.genderType} glass />
          {hostel.verified && <VerifiedBadge glass />}
        </div>
        {hostel.rent && (
          <p className="text-night-fg absolute start-4 bottom-3 flex items-baseline gap-1.5">
            <span className="text-[0.625rem] font-semibold tracking-[0.22em] uppercase opacity-80">
              {t('hostel.from')}
            </span>
            <span className="font-display ltr-nums text-[1.625rem] leading-none font-medium">
              {formatRent(hostel.rent.min)}
            </span>
            <span className="text-xs opacity-80">{t('common.perSeat')}</span>
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h3 className="font-display text-heading text-[1.5rem] leading-tight font-medium">
            <Link
              href={{ pathname: `/h/${hostel.slug}`, query: from ? { from } : {} }}
              className="decoration-accent underline-offset-4 group-focus-within:underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              {hostel.name}
            </Link>
          </h3>
          <p className="text-small text-muted mt-1 flex items-center gap-1.5">
            <MapPin aria-hidden className="text-accent-text size-3.5 shrink-0" />
            <span className="truncate">{localName(hostel.area)}</span>
            {hostel.distanceMeters !== null && (
              <span className="ms-1 inline-flex shrink-0 items-center gap-0.5">
                <Navigation aria-hidden className="size-3" />
                <span className="ltr-nums">{formatDistance(hostel.distanceMeters)}</span>
              </span>
            )}
          </p>
        </div>

        <div className="border-border flex items-center justify-between gap-2 border-y py-2.5">
          <p className="text-small flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-seat-available-fg inline-flex items-center gap-1.5 font-semibold">
              <span aria-hidden className="bg-seat-available size-2 rounded-full" />
              {t('hostel.freeCount', { count: seats.available })}
            </span>
            {seats.nextMonth > 0 && (
              <span className="text-seat-next-fg inline-flex items-center gap-1.5">
                <span aria-hidden className="bg-seat-next size-2 rounded-full" />
                {t('hostel.nextCount', { count: seats.nextMonth })}
              </span>
            )}
          </p>
          <p className="text-muted shrink-0 text-xs">
            {t('hostel.totalSeats', { count: seats.total })}
          </p>
        </div>

        {hostel.byRoomType.length > 0 && <RoomTypeChips types={hostel.byRoomType} />}

        {hostel.facilities.length > 0 && (
          <ul
            className="text-muted flex flex-wrap gap-x-4 gap-y-1.5 text-xs"
            aria-label={t('hostel.facilitiesTitle')}
          >
            {hostel.facilities.map((f) => (
              <li key={f.code} className="inline-flex items-center gap-1.5">
                <FacilityIcon icon={f.icon} className="text-accent-text size-3.5" />
                {localName(f)}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <FreshnessLabel updatedAt={hostel.availabilityUpdatedAt} freshness={hostel.freshness} />
          <span
            aria-hidden
            className="text-primary-text inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-[0.18em] uppercase"
          >
            {t('hostel.viewDetails')}
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function HostelCardSkeleton() {
  return (
    <div className="border-border bg-surface overflow-hidden rounded-[var(--radius-card)] border">
      <div className="bg-subtle aspect-[4/3] animate-pulse motion-reduce:animate-none" />
      <div className="space-y-3 p-5">
        <div className="bg-subtle h-5 w-2/3 animate-pulse rounded" />
        <div className="bg-subtle h-4 w-1/3 animate-pulse rounded" />
        <div className="bg-subtle h-10 animate-pulse rounded" />
        <div className="bg-subtle h-4 w-full animate-pulse rounded" />
      </div>
    </div>
  );
}
