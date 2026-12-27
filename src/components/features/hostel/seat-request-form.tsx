'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, fieldAria } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { useErrorMessage } from '@/hooks/use-error-message';
import { applyApiFieldErrors, useFieldError } from '@/hooks/use-form-helpers';
import { useCreateSeatRequest } from '@/hooks/use-seat-requests';
import { Link } from '@/i18n/navigation';
import type { PublicSeat } from '@/lib/api/types';
import { seatRequestSchema, type SeatRequestForm as Values } from '@/lib/forms/seat-request-schema';
import { currentSource } from '@/lib/utils/contact-source';
import { formatShortDate, todayIso } from '@/lib/utils/format';

/** FR-101: move-in date + optional message → the hostel reviews the request. */
export function SeatRequestForm({ seat, onClose }: { seat: PublicSeat; onClose: () => void }) {
  const t = useTranslations('seatRequest');
  const tc = useTranslations('common');
  const errorMessage = useErrorMessage();
  const create = useCreateSeatRequest();

  // A leave date can already be past (resident not checked out yet), so never before today.
  const today = todayIso();
  const minDate = seat.availableFrom && seat.availableFrom > today ? seat.availableFrom : today;

  const form = useForm<Values>({
    resolver: zodResolver(seatRequestSchema(minDate)),
    defaultValues: { moveInDate: minDate, message: '' },
  });
  const err = useFieldError(form.formState.errors);

  const submit = form.handleSubmit((v) =>
    create.mutate(
      {
        seatId: seat.id,
        moveInDate: v.moveInDate,
        message: v.message || undefined,
        source: currentSource(),
      },
      { onError: (error) => applyApiFieldErrors(error, form.setError, ['moveInDate', 'message']) },
    ),
  );

  if (create.isSuccess) {
    return (
      <div className="space-y-4">
        <Alert tone="success">
          <p className="font-medium">{t('sentTitle')}</p>
          <p className="mt-1">{t('sentText', { date: formatShortDate(create.data.expiresAt) })}</p>
        </Alert>
        <Button asChild className="w-full">
          <Link href="/account/seat-requests">{t('viewMine')}</Link>
        </Button>
        <Button variant="outline" className="w-full" onClick={onClose}>
          {tc('close')}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field id="move-in-date" label={t('moveInDate')} error={err('moveInDate')}>
        <Input
          type="date"
          min={minDate}
          {...fieldAria('move-in-date', err('moveInDate'))}
          {...form.register('moveInDate')}
        />
      </Field>
      <Field
        id="request-message"
        label={t('message')}
        optionalLabel={tc('optional')}
        error={err('message')}
      >
        <Textarea
          maxLength={1000}
          placeholder={t('messagePlaceholder')}
          {...fieldAria('request-message', err('message'))}
          {...form.register('message')}
        />
      </Field>
      <p className="text-muted flex gap-2 text-xs">
        <ShieldCheck aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        {t('privacy')}
      </p>
      {create.isError && <Alert tone="error">{errorMessage(create.error)}</Alert>}
      <Button type="submit" className="w-full" loading={create.isPending}>
        {t('send')}
      </Button>
    </form>
  );
}
