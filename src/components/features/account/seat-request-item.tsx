'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Alert } from '@/components/ui/alert';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { useErrorMessage } from '@/hooks/use-error-message';
import { useCancelSeatRequest } from '@/hooks/use-seat-requests';
import { Link } from '@/i18n/navigation';
import type { SeatRequest, SeatRequestStatus } from '@/lib/api/types';
import { formatShortDate } from '@/lib/utils/format';

const statusTone: Record<SeatRequestStatus, BadgeTone> = {
  PENDING: 'next',
  ACCEPTED: 'available',
  REJECTED: 'occupied',
  CANCELLED: 'neutral',
  EXPIRED: 'neutral',
  CONVERTED: 'available',
};

/** One of the student's requests: status, what happens next, cancel while pending (FR-101). */
export function SeatRequestItem({ request }: { request: SeatRequest }) {
  const t = useTranslations('seatRequest');
  const errorMessage = useErrorMessage();
  const toast = useToast();
  const cancel = useCancelSeatRequest();
  const [confirming, setConfirming] = useState(false);

  const { status, closedByHostel, hostel, seat } = request;
  const note = closedByHostel
    ? t('noteClosed')
    : status === 'PENDING'
      ? t('notePending', { date: formatShortDate(request.expiresAt) })
      : status === 'ACCEPTED'
        ? t('noteAccepted')
        : status === 'REJECTED' && request.rejectReason
          ? t('noteRejected', { reason: request.rejectReason })
          : status === 'EXPIRED'
            ? t('noteExpired')
            : null;

  const close = () => {
    setConfirming(false);
    cancel.reset();
  };

  return (
    <li className="space-y-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <Link
            href={`/h/${hostel.slug}`}
            className="text-primary-text font-semibold break-words hover:underline"
          >
            {hostel.name}
          </Link>
          <p className="text-small text-muted">
            {t('seat', { seat: seat.label, room: seat.roomNumber })} ·{' '}
            {t('moveIn', { date: formatShortDate(request.moveInDate) })}
          </p>
          <p className="text-muted text-xs">
            {t('sentOn', { date: formatShortDate(request.createdAt) })}
          </p>
        </div>
        <Badge tone={closedByHostel ? 'neutral' : statusTone[status]}>
          {closedByHostel ? t('closedByHostel') : t(`status.${status}`)}
        </Badge>
      </div>

      {request.message && (
        <p className="text-small text-fg/90 border-border border-s-2 ps-3 break-words whitespace-pre-line">
          {request.message}
        </p>
      )}
      {note && <p className="text-small text-muted break-words">{note}</p>}

      {!closedByHostel && status === 'ACCEPTED' && (
        <Button asChild size="sm">
          <Link href={`/h/${hostel.slug}#contact`}>{t('contactHostel')}</Link>
        </Button>
      )}
      {!closedByHostel && status === 'PENDING' && (
        <Button size="sm" variant="outline" onClick={() => setConfirming(true)}>
          {t('cancel')}
        </Button>
      )}

      <Dialog
        open={confirming}
        onClose={close}
        title={t('cancelTitle')}
        description={t('cancelText', { hostel: hostel.name })}
        footer={
          <>
            <Button variant="ghost" onClick={close}>
              {t('keep')}
            </Button>
            <Button
              variant="danger"
              loading={cancel.isPending}
              onClick={() =>
                cancel.mutate(request.id, {
                  onSuccess: () => {
                    setConfirming(false);
                    toast(t('cancelled'));
                  },
                })
              }
            >
              {t('cancel')}
            </Button>
          </>
        }
      >
        {cancel.isError && <Alert tone="error">{errorMessage(cancel.error)}</Alert>}
      </Dialog>
    </li>
  );
}
