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
  getUniversities,
  searchHostels,
} from '@/lib/api/endpoints/public';
import { isApiError } from '@/lib/api/errors';
import type { FinderPage } from '@/lib/api/types';
import { filterParams, toFinderQuery, type SearchParams } from '@/lib/finder/url';
import { localName } from '@/lib/utils/format';

type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'finder' });
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: { canonical: `/${locale}/hostels`, languages: { ur: '/ur/hostels', en: '/en/hostels' } },
  };
}

export default async function FinderPageRoute({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('finder');
  const sp = await searchParams;
  const query = toFinderQuery(sp);
  const urlParams = filterParams(sp);

  const [cities, facilities] = await Promise.all([
    getCities().catch(() => []),
    getFacilities().catch(() => []),
  ]);
  const city = cities.find((c) => c.slug === (query.city ?? 'islamabad')) ?? cities[0];
  const [areas, universities] = city
    ? await Promise.all([getAreas(city.id).catch(() => []), getUniversities(city.id).catch(() => [])])
    : [[], []];

  let page: FinderPage | null = null;
  let failure: 'invalid' | 'error' | null = null;
  try {
    page = await searchHostels(query);
  } catch (error) {
    failure = isApiError(error) && (error.status === 400 || error.status === 404) ? 'invalid' : 'error';
  }

  const cityName = page ? localName(page.city, locale) : city ? localName(city, locale) : '';

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-5">
        <h1 className="text-h1">{t('title', { city: cityName })}</h1>
        <p className="mt-1 text-muted">{t('subtitle')}</p>
      </header>

      <div className="sticky top-16 z-20 -mx-4 mb-6 border-b border-border bg-bg/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-[var(--radius-card)] sm:border sm:bg-surface/90 sm:px-4">
        <FinderFilters
          params={urlParams}
          cities={cities}
          areas={areas}
          universities={universities}
          facilities={facilities.filter((f) => f.isFilterable)}
        />
      </div>

      {page ? (
        <ResultsList key={JSON.stringify(query)} initial={page} query={query} />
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
