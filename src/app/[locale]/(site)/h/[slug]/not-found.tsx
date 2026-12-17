'use client';

// Client Component on purpose: Next.js renders this boundary eagerly with every hostel page, and
// as a Server Component its translations had no request locale, so next-intl fell back to
// `headers()` and turned the whole route dynamic (no ISR). On the client it reads the locale from
// the NextIntlClientProvider in the locale layout.
import { SearchX } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Link } from '@/i18n/navigation';

/** Hostel not visible (draft, pending, removed, read-only) → friendly page (FR-60). */
export default function HostelNotListed() {
  const t = useTranslations('hostel');
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <EmptyState
        titleAs="h1"
        icon={SearchX}
        title={t('notListedTitle')}
        text={t('notListedText')}
        action={
          <Button asChild>
            <Link href="/hostels">{t('browseOthers')}</Link>
          </Button>
        }
      />
    </div>
  );
}
