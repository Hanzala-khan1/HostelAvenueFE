'use client';

import { RotateCcw, TriangleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { supportWhatsappUrl } from '@/lib/utils/links';

/**
 * Body of the error boundaries. `standalone` renders its own `<main>` (the locale-level boundary
 * replaces the whole layout); inside the site layout, `<main>` already exists.
 */
export function ErrorView({ reset, standalone }: { reset: () => void; standalone?: boolean }) {
  const t = useTranslations('errorPage');
  const support = supportWhatsappUrl(t('supportMessage'));
  const Wrapper = standalone ? 'main' : 'div';
  return (
    <Wrapper
      id={standalone ? 'main' : undefined}
      className="mx-auto w-full max-w-2xl flex-1 px-4 py-16 sm:py-24"
    >
      <EmptyState
        icon={TriangleAlert}
        title={t('title')}
        text={t('text')}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={reset}>
              <RotateCcw aria-hidden className="size-4" />
              {t('retry')}
            </Button>
            {support && (
              <Button asChild variant="outline">
                <a href={support} target="_blank" rel="noopener noreferrer">
                  {t('support')}
                </a>
              </Button>
            )}
          </div>
        }
      />
    </Wrapper>
  );
}
