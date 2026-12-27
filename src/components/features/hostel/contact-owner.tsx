'use client';

import { LogIn, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useErrorMessage } from '@/hooks/use-error-message';
import { useHostelReturnPath } from '@/hooks/use-hostel-return-path';
import { useMe } from '@/hooks/use-me';
import { useRevealContact } from '@/hooks/use-owner-contact';
import { Link } from '@/i18n/navigation';
import { currentSource } from '@/lib/utils/contact-source';
import { formatPhone } from '@/lib/utils/format';
import { dashboardUrl } from '@/lib/utils/links';
import { trackHostelEvent } from '@/lib/utils/track';

/**
 * FR-62: owner phone / WhatsApp for logged-in students only. Guests see "Log in to contact
 * owner"; the API never sends a phone number to a guest.
 */
export function ContactOwner({
  hostelId,
  slug,
  hasWhatsapp,
}: {
  hostelId: string;
  slug: string;
  hasWhatsapp: boolean;
}) {
  const t = useTranslations('hostel');
  const { me, isPending, isStudent } = useMe();
  const reveal = useRevealContact(slug);
  const returnPath = useHostelReturnPath(slug);
  const errorMessage = useErrorMessage();

  if (isPending) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-11" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  }

  if (!me) {
    return (
      <div className="space-y-3">
        <Button asChild size="lg" className="w-full">
          <Link href={{ pathname: '/login', query: { next: returnPath } }}>
            <LogIn aria-hidden className="size-4" />
            {t('loginToContact')}
          </Link>
        </Button>
        <p className="text-small text-muted">{t('loginToContactHint')}</p>
        <p className="text-small">
          <Link
            href={{ pathname: '/signup', query: { next: returnPath } }}
            className="text-primary-text font-medium hover:underline"
          >
            {t('createFreeAccount')}
          </Link>
        </p>
      </div>
    );
  }

  if (!isStudent) {
    return (
      <Alert>
        {t('studentsOnly')}{' '}
        <a href={dashboardUrl()} className="font-medium underline">
          {t('openDashboard')}
        </a>
      </Alert>
    );
  }

  const contact = reveal.data;
  if (contact) {
    return (
      <div className="space-y-2.5">
        <Button asChild size="lg" className="w-full">
          <a href={`tel:${contact.phone}`} onClick={() => trackHostelEvent(hostelId, 'CALL_CLICK')}>
            <Phone aria-hidden className="size-4" />
            {t('call')} <span>{formatPhone(contact.phone)}</span>
          </a>
        </Button>
        {contact.whatsappUrl && (
          <Button asChild size="lg" variant="outline" className="w-full">
            <a
              href={contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackHostelEvent(hostelId, 'WHATSAPP_CLICK')}
            >
              <MessageCircle aria-hidden className="size-4 text-[#25D366]" />
              {t('whatsapp')}
            </a>
          </Button>
        )}
        <p className="text-muted flex items-center gap-1.5 text-xs">
          <ShieldCheck aria-hidden className="size-3.5" />
          {t('contactPrivacy')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Button
        size="lg"
        className="w-full"
        loading={reveal.isPending}
        onClick={() => reveal.mutate(currentSource())}
      >
        <Phone aria-hidden className="size-4" />
        {hasWhatsapp ? t('showContact') : t('showPhone')}
      </Button>
      {reveal.isError && <Alert tone="error">{errorMessage(reveal.error)}</Alert>}
    </div>
  );
}
