'use client';

import { useTranslations } from 'next-intl';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useErrorMessage } from '@/hooks/use-error-message';
import { useSeatRequests } from '@/hooks/use-seat-requests';
import { Link } from '@/i18n/navigation';

import { SeatRequestItem } from './seat-request-item';

/**
 * FR-101 "My requests". With `preview` only the newest few are shown, with a link to the full page
 * (`/account/seat-requests`, also the target of the API's notification links).
 */
export function SeatRequestsList({ preview }: { preview?: number }) {
  const t = useTranslations('seatRequest');
  const tc = useTranslations('common');
  const errorMessage = useErrorMessage();
  const query = useSeatRequests();

  if (query.isPending) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
    );
  }

  if (!query.data) {
    return (
      <div className="space-y-3">
        <Alert tone="error">{errorMessage(query.error)}</Alert>
        <Button
          size="sm"
          variant="outline"
          loading={query.isFetching}
          onClick={() => void query.refetch()}
        >
          {tc('retry')}
        </Button>
      </div>
    );
  }

  const requests = query.data.pages.flatMap((page) => page.data);
  if (requests.length === 0) {
    return (
      <div>
        <p className="text-small text-muted">{t('empty')}</p>
        <Button asChild variant="soft" className="mt-4">
          <Link href="/hostels">{t('findHostel')}</Link>
        </Button>
      </div>
    );
  }

  const shown = preview ? requests.slice(0, preview) : requests;
  return (
    <div>
      <ul className="divide-border divide-y">
        {shown.map((request) => (
          <SeatRequestItem key={request.id} request={request} />
        ))}
      </ul>
      {preview ? (
        <Button asChild variant="soft" className="mt-5">
          <Link href="/account/seat-requests">{t('viewAll')}</Link>
        </Button>
      ) : (
        query.hasNextPage && (
          <Button
            variant="outline"
            className="mt-5"
            loading={query.isFetchingNextPage}
            onClick={() => void query.fetchNextPage()}
          >
            {t('loadMore')}
          </Button>
        )
      )}
      {query.isFetchNextPageError && (
        <Alert tone="error" className="mt-3">
          {errorMessage(query.error)}
        </Alert>
      )}
    </div>
  );
}
