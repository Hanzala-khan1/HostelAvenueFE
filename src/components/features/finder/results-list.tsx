'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { List, Map as MapIcon, SearchX, X } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useTransition } from 'react';

import { HostelCard, HostelCardSkeleton } from '@/components/features/hostel/hostel-card';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Tabs } from '@/components/ui/tabs';
import { useErrorMessage } from '@/hooks/use-error-message';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { finderApi } from '@/lib/api/endpoints/finder';
import type { FinderPage, FinderQuery } from '@/lib/api/types';
import { areaParams, parseArea, type Point, type SearchArea } from '@/lib/finder/area';
import { formatDistance } from '@/lib/utils/format';

// Leaflet only loads when the map is opened (TECH_STACK §13.7).
const FinderMap = dynamic(() => import('./finder-map').then((m) => m.FinderMap), {
  ssr: false,
  loading: () => <div className="bg-subtle h-[70dvh] animate-pulse rounded-[var(--radius-card)]" />,
});

/**
 * Cards of the first page come from the server; "Load more" fetches the next cursor pages in
 * the browser and appends them. The map loads its own pins (FR-63) and stays mounted when filters
 * change, so the student keeps their place on it.
 */
export function ResultsList({
  initial,
  query,
  cityCenter,
}: {
  initial: FinderPage;
  query: FinderQuery;
  cityCenter: Point | null;
}) {
  const t = useTranslations('finder');
  const errorMessage = useErrorMessage();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const view = searchParams.get('view') === 'map' ? 'map' : 'list';

  const results = useInfiniteQuery({
    queryKey: ['finder', query],
    queryFn: ({ pageParam, signal }) => finderApi.search({ ...query, cursor: pageParam }, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    initialData: { pages: [initial], pageParams: [undefined] },
    staleTime: 60_000,
  });

  const hostels = results.data.pages.flatMap((p) => p.data);

  const setView = (next: 'list' | 'map') => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'map') params.set('view', 'map');
    else params.delete('view');
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const area = parseArea(query);
  const setArea = (next: SearchArea | null) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const key of ['near', 'radiusKm', 'polygon']) params.delete(key);
    for (const [key, value] of Object.entries(areaParams(next))) params.set(key, value);
    startTransition(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-small text-muted font-normal" aria-live="polite">
          {view === 'map' ? t('onMap') : t('showing', { count: hostels.length })}
        </h2>
        <Tabs
          label={t('viewLabel')}
          value={view}
          onChange={setView}
          options={[
            { value: 'list', label: t('list'), icon: <List aria-hidden className="size-4" /> },
            { value: 'map', label: t('map'), icon: <MapIcon aria-hidden className="size-4" /> },
          ]}
        />
      </div>

      {area && (
        <p className="bg-primary-soft text-small text-fg mb-4 inline-flex max-w-full items-center gap-1 rounded-full ps-4">
          <span className="truncate">
            {area.type === 'radius'
              ? t('areaRadius', { distance: formatDistance(area.km * 1000) })
              : t('areaDrawn')}
          </span>
          <button
            type="button"
            onClick={() => setArea(null)}
            disabled={pending}
            aria-label={t('clearArea')}
            className="hover:bg-subtle grid size-9 shrink-0 place-items-center rounded-full"
          >
            <X aria-hidden className="size-4" />
          </button>
        </p>
      )}

      {view === 'map' ? (
        <FinderMap
          hostels={hostels}
          query={query}
          cityCenter={cityCenter}
          pending={pending}
          onAreaChange={setArea}
        />
      ) : hostels.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={t('emptyTitle')}
          text={t('emptyText')}
          action={
            <Button asChild variant="outline">
              <Link href="/hostels">{t('reset')}</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hostels.map((hostel, i) => (
            <li key={hostel.id} className="flex">
              <HostelCard hostel={hostel} priority={i < 3} from="finder" />
            </li>
          ))}
          {results.isFetchingNextPage &&
            Array.from({ length: 3 }, (_, i) => (
              <li key={`s${i}`}>
                <HostelCardSkeleton />
              </li>
            ))}
        </ul>
      )}

      {view === 'list' && results.isFetchNextPageError && (
        <Alert tone="error" className="mt-6">
          {errorMessage(results.error)}
        </Alert>
      )}

      {view === 'list' && results.hasNextPage && (
        <div className="mt-8 flex justify-center">
          <Button
            variant="outline"
            size="lg"
            loading={results.isFetchingNextPage}
            onClick={() => results.fetchNextPage()}
          >
            {t('loadMore')}
          </Button>
        </div>
      )}
    </div>
  );
}
