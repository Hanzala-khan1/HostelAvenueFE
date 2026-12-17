'use client';

import { Languages } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';

import { usePathname, useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

/** Switches ur ⇄ en, keeping the current path and query (FR-68). */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations('nav');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const target = locale === 'ur' ? 'en' : 'ur';

  return (
    <button
      type="button"
      lang={target}
      onClick={() => {
        const query = Object.fromEntries(searchParams.entries());
        router.replace({ pathname, query }, { locale: target, scroll: false });
      }}
      aria-label={t('switchLanguage')}
      className={cn(
        'inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-small font-medium text-fg transition-colors hover:bg-subtle',
        className,
      )}
    >
      <Languages aria-hidden className="size-4 text-muted" />
      <span className={target === 'ur' ? 'font-urdu' : 'font-sans'}>{t('language')}</span>
    </button>
  );
}
