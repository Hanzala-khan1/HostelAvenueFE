import { SearchX, ServerCrash } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { FinderFilters } from '@/components/features/finder/finder-filters';
import { ResultsList } from '@/components/features/finder/results-list';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import {
  getAreas,
  getCities,
  getFacilities,
  getHostelCities,
  getUniversities,
  searchHostels,
} from '@/lib/api/endpoints/public';
import { isApiError } from '@/lib/api/errors';
import type { FinderPage } from '@/lib/api/types';
import { filterParams, toFinderQuery, type SearchParams } from '@/lib/finder/url';
import { localName } from '@/lib/utils/format';

// Filters come from the URL, so every request renders; API responses are still cached 60 s.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'finder' });
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: { canonical: '/hostels' },
  };
}

export default async function FinderPageRoute({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('finder');
  const sp = await searchParams;
  const query = toFinderQuery(sp);
  const urlParams = filterParams(sp);

  let page: FinderPage | null = null;
  let failure: 'invalid' | 'error' | null = null;
  const lists = Promise.all([
    getCities().catch(() => []),
    getHostelCities().catch(() => []),
    getFacilities().catch(() => []),
  ]);
  try {
    page = await searchHostels(query);
  } catch (error) {
    failure =
      isApiError(error) && (error.status === 400 || error.status === 404) ? 'invalid' : 'error';
  }

  const [cities, hostelCities, facilities] = await lists;

  // The API chooses the city when the URL has none, so take it from the answer.
  const citySlug = page?.city.slug ?? query.city;
  const city = cities.find((c) => c.slug === citySlug);
  const [areas, universities] = city
    ? await Promise.all([
        getAreas(city.id).catch(() => []),
        getUniversities(city.id).catch(() => []),
      ])
    : [[], []];

  const cityName = page ? localName(page.city) : city ? localName(city) : '';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header className="mb-8">
        <p className="text-eyebrow text-accent-text flex items-center gap-3">
          <span aria-hidden className="gold-rule" />
          {t('eyebrow')}
        </p>
        <h1 className="text-h1 text-heading mt-4 sm:text-[3.25rem]">
          {t('title', { city: cityName })}
        </h1>
        <p className="text-muted mt-3 max-w-2xl text-[1.0625rem]">{t('subtitle')}</p>
      </header>

      <div className="border-border bg-bg/90 sm:bg-surface/90 sticky top-[4.5rem] z-20 -mx-4 mb-6 border-b px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-[var(--radius-card)] sm:border sm:px-4">
        <FinderFilters
          params={urlParams}
          cities={cities}
          hostelCities={hostelCities}
          citySlug={citySlug}
          areas={areas}
          universities={universities}
          facilities={facilities.filter((f) => f.isFilterable)}
        />
      </div>

      {page ? (
        <ResultsList initial={page} query={query} cityCenter={city ? [city.lat, city.lng] : null} />
      ) : (
        <EmptyState
          icon={failure === 'invalid' ? SearchX : ServerCrash}
          title={failure === 'invalid' ? t('invalidTitle') : t('errorTitle')}
          text={failure === 'invalid' ? t('invalidText') : t('errorText')}
          action={
            <Button asChild variant="outline">
              <Link href="/hostels">{t('reset')}</Link>
            </Button>
          }
        />
      )}
    </div>
  );
}
