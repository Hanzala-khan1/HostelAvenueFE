'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { List, Map as MapIcon, SearchX } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';

import { HostelCard, HostelCardSkeleton } from '@/components/features/hostel/hostel-card';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Tabs } from '@/components/ui/tabs';
import { useErrorMessage } from '@/hooks/use-error-message';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { finderApi } from '@/lib/api/endpoints/finder';
import type { FinderPage, FinderQuery } from '@/lib/api/types';

// Leaflet only loads when the map is opened (TECH_STACK §13.7).
const FinderMap = dynamic(() => import('./finder-map').then((m) => m.FinderMap), {
  ssr: false,
  loading: () => <div className="bg-subtle h-[70dvh] animate-pulse rounded-[var(--radius-card)]" />,
});

/**
 * Cards of the first page come from the server; "Load more" fetches the next cursor pages in
 * the browser and appends them. The map shows every loaded hostel (API_GAPS G3: no bbox API yet).
 */
export function ResultsList({ initial, query }: { initial: FinderPage; query: FinderQuery }) {
  const t = useTranslations('finder');
  const errorMessage = useErrorMessage();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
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

  if (hostels.length === 0) {
    return (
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
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-small text-muted font-normal" aria-live="polite">
          {t('showing', { count: hostels.length })}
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

      {view === 'map' ? (
        <FinderMap hostels={hostels} />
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

      {results.isFetchNextPageError && (
        <Alert tone="error" className="mt-6">
          {errorMessage(results.error)}
        </Alert>
      )}

      {results.hasNextPage && (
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
      {view === 'map' && results.hasNextPage && (
        <p className="text-muted mt-3 text-center text-xs">{t('mapLoadedOnly')}</p>
      )}
    </div>
  );
}
