import { ExternalLink, MapPin, StickyNote } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AvailabilityTable } from '@/components/features/hostel/availability-table';
import { FreshnessLabel, GenderBadge, VerifiedBadge } from '@/components/features/hostel/badges';
import { ContactOwner } from '@/components/features/hostel/contact-owner';
import { FacilityIcon } from '@/components/features/hostel/facility-icon';
import { NearbyLandmarks } from '@/components/features/hostel/nearby-landmarks';
import { PageView } from '@/components/features/hostel/page-view';
import { PhotoGallery } from '@/components/features/hostel/photo-gallery';
import { RoomsExplorer } from '@/components/features/hostel/rooms-explorer';
import { ShareButton } from '@/components/features/hostel/share-button';
import { buttonClasses } from '@/components/ui/button';
import { publicEnv } from '@/config/env';
import type { Locale } from '@/i18n/routing';
import { getPublicHostel } from '@/lib/api/endpoints/public';
import { isApiError } from '@/lib/api/errors';
import type { PublicHostel } from '@/lib/api/types';
import { formatRent, formatRentRange, localName } from '@/lib/utils/format';

// ISR: rendered on first visit, cached, refreshed every 60 s and on demand by the API
// (POST /api/revalidate after seat / profile changes — TECH_STACK §4).
export const revalidate = 60;

// No hostel is built ahead of time: each page renders on its first visit and is then cached
// (ISR: 60 s, plus on-demand revalidation by tag via /api/revalidate). Without this, Next.js
// renders the dynamic segment on every request.
export function generateStaticParams(): { slug: string }[] {
  return [];
}

type Params = Promise<{ locale: Locale; slug: string }>;

async function load(slug: string): Promise<PublicHostel | null> {
  try {
    return await getPublicHostel(slug);
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const hostel = await load(slug);
  const t = await getTranslations({ locale, namespace: 'hostel' });
  if (!hostel) return { title: t('notListedTitle'), robots: { index: false } };

  const area = localName(hostel.area);
  const city = localName(hostel.city);
  const description = t('metaDescription', {
    name: hostel.name,
    area,
    city,
    available: hostel.seats.available,
    rent: hostel.rent ? formatRent(hostel.rent.min) : '—',
  });
  const cover = hostel.photos[0];
  return {
    title: `${hostel.name} — ${area}, ${city}`,
    description,
    alternates: { canonical: `/h/${slug}` },
    openGraph: {
      type: 'website',
      title: hostel.name,
      description,
      url: `/h/${slug}`,
      images: cover ? [{ url: cover.url, width: cover.width, height: cover.height }] : undefined,
    },
    twitter: { card: cover ? 'summary_large_image' : 'summary' },
  };
}

export default async function HostelPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const hostel = await load(slug);
  if (!hostel) notFound();

  const t = await getTranslations('hostel');
  const tc = await getTranslations('common');
  const area = localName(hostel.area);
  const city = localName(hostel.city);
  const mapsUrl = hostel.location
    ? `https://www.google.com/maps/search/?api=1&query=${hostel.location.lat},${hostel.location.lng}`
    : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Hostel',
    name: hostel.name,
    url: `${publicEnv.siteUrl}/h/${slug}`,
    description: hostel.description ?? undefined,
    image: hostel.photos.map((p) => p.url),
    address: {
      '@type': 'PostalAddress',
      streetAddress: hostel.address,
      addressLocality: hostel.city.nameEn,
      addressRegion: hostel.area.nameEn,
      addressCountry: 'PK',
    },
    geo: hostel.location
      ? { '@type': 'GeoCoordinates', latitude: hostel.location.lat, longitude: hostel.location.lng }
      : undefined,
    amenityFeature: hostel.facilities.map((f) => ({
      '@type': 'LocationFeatureSpecification',
      name: f.nameEn,
      value: true,
    })),
    priceRange: hostel.rent ? `PKR ${hostel.rent.min}–${hostel.rent.max} / month` : undefined,
  };

  return (
    <div data-sticky-bar className="mx-auto max-w-6xl px-4 pt-4 pb-28 sm:px-6 sm:pt-8 lg:pb-16">
      <script
        type="application/ld+json"
        // JSON-LD for search engines (FR-60 SEO). Escape "<" so content can't close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <PageView hostelId={hostel.id} />
      <PhotoGallery photos={hostel.photos} name={hostel.name} />

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <div className="min-w-0 space-y-10">
          {/* Title block */}
          <header className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <GenderBadge type={hostel.genderType} />
              {hostel.verified && <VerifiedBadge />}
              <FreshnessLabel
                updatedAt={hostel.availabilityUpdatedAt}
                freshness={hostel.freshness}
              />
            </div>
            <h1 className="text-h1 text-heading sm:text-[3.25rem]">{hostel.name}</h1>
            <p className="text-muted flex items-start gap-1.5">
              <MapPin aria-hidden className="mt-1 size-4 shrink-0" />
              <span>
                {area}, {city}
                <span className="text-small block">{hostel.address}</span>
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <ShareButton url={hostel.shareUrl} title={hostel.name} />
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-small text-primary-text hover:bg-subtle inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] px-3 font-medium"
                >
                  <ExternalLink aria-hidden className="size-4" />
                  {t('openMap')}
                </a>
              )}
            </div>
            {/* Seat summary */}
            <dl className="grid grid-cols-3 gap-2 pt-2">
              <Stat label={t('statFree')} value={hostel.seats.available} tone="available" />
              <Stat label={t('statNext')} value={hostel.seats.nextMonth} tone="next" />
              <Stat label={t('statTotal')} value={hostel.seats.total} />
            </dl>
          </header>

          {hostel.description && (
            <section aria-labelledby="about">
              <h2 id="about" className="text-h2 mb-3">
                {t('aboutTitle')}
              </h2>
              <p className="text-fg/90 whitespace-pre-line">{hostel.description}</p>
            </section>
          )}

          <section aria-labelledby="availability">
            <h2 id="availability" className="text-h2 mb-1">
              {t('availabilityTitle')}
            </h2>
            <p className="text-small text-muted mb-4">{t('availabilityHint')}</p>
            <AvailabilityTable types={hostel.byRoomType} />
          </section>

          {(hostel.facilities.length > 0 || hostel.notesForStudents) && (
            <section aria-labelledby="facilities">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="facilities" className="text-h2">
                  {t('facilitiesTitle')}
                </h2>
                <span className="text-small text-seat-available-fg font-medium">
                  {t('includedInRent')}
                </span>
              </div>
              {hostel.facilities.length > 0 && (
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {hostel.facilities.map((f) => (
                    <li
                      key={f.code}
                      className="border-border bg-surface text-small flex items-center gap-2.5 rounded-[var(--radius-control)] border px-3 py-2.5"
                    >
                      <span className="bg-night text-accent grid size-9 shrink-0 place-items-center rounded-[var(--radius-control)]">
                        <FacilityIcon icon={f.icon} className="size-4" />
                      </span>
                      {localName(f)}
                    </li>
                  ))}
                </ul>
              )}
              {hostel.notesForStudents && (
                <div className="border-accent/30 bg-accent-soft/60 mt-4 rounded-[var(--radius-card)] border p-4">
                  <h3 className="text-h4 mb-1.5 flex items-center gap-2">
                    <StickyNote aria-hidden className="text-accent-text size-4" />
                    {t('notesTitle')}
                  </h3>
                  <p className="text-small text-fg/90 whitespace-pre-line">
                    {hostel.notesForStudents}
                  </p>
                </div>
              )}
            </section>
          )}

          {hostel.landmarks.length > 0 && (
            <section aria-labelledby="nearby">
              <h2 id="nearby" className="text-h2 mb-1">
                {t('nearbyTitle')}
              </h2>
              <p className="text-small text-muted mb-4">{t('nearbyHint')}</p>
              <NearbyLandmarks landmarks={hostel.landmarks} citySlug={hostel.city.slug} />
            </section>
          )}

          <section aria-labelledby="rooms">
            <h2 id="rooms" className="text-h2 mb-1">
              {t('roomsTitle')}
            </h2>
            <p className="text-small text-muted mb-4">{t('roomsHint')}</p>
            <RoomsExplorer rooms={hostel.rooms} slug={slug} genderType={hostel.genderType} />
          </section>
        </div>

        {/* Contact — sticky sidebar on desktop */}
        <aside id="contact" className="scroll-mt-24 lg:relative">
          <div className="border-border bg-surface shadow-raised rounded-[var(--radius-card)] border p-5 lg:sticky lg:top-24">
            {hostel.rent && (
              <p className="mb-4">
                <span className="text-small text-muted">{t('rentRange')}</span>
                <span className="text-h2 block">
                  {formatRentRange(hostel.rent.min, hostel.rent.max)}
                </span>
                <span className="text-muted text-xs">{tc('perSeat')}</span>
              </p>
            )}
            <h2 className="text-h4 mb-3">{t('contactTitle')}</h2>
            <ContactOwner hostelId={hostel.id} slug={slug} hasWhatsapp={hostel.hasWhatsapp} />
          </div>
        </aside>
      </div>

      {/* Mobile sticky bar */}
      <div className="border-border bg-surface/95 fixed inset-x-0 bottom-0 z-30 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="min-w-0">
            {hostel.rent ? (
              <p className="font-display text-heading ltr-nums truncate text-[1.375rem] leading-tight font-medium">
                {formatRent(hostel.rent.min)}
              </p>
            ) : null}
            <p className="truncate text-xs">
              {hostel.rent && <span className="text-muted">{t('from')} · </span>}
              <span className="text-seat-available-fg">
                {t('freeCount', { count: hostel.seats.available })}
              </span>
            </p>
          </div>
          <a href="#contact" className={buttonClasses({ size: 'md', className: 'px-5' })}>
            {t('contactTitle')}
          </a>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: 'available' | 'next';
}) {
  return (
    <div className="border-border bg-surface rounded-[var(--radius-control)] border px-3 py-2.5">
      <dt className="text-muted text-xs">{label}</dt>
      <dd
        className={
          tone === 'available'
            ? 'text-h3 text-seat-available-fg'
            : tone === 'next'
              ? 'text-h3 text-seat-next-fg'
              : 'text-h3'
        }
      >
        {value}
      </dd>
    </div>
  );
}
