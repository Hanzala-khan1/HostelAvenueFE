import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Suspense } from 'react';

import { Link } from '@/i18n/navigation';

import { HeaderAccount } from './header-account';
import { LanguageSwitcher } from './language-switcher';
import { Logo } from './logo';

export function SiteHeader() {
  const t = useTranslations('nav');
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/85 backdrop-blur-md supports-[backdrop-filter]:bg-surface/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href="/" className="me-auto rounded-[var(--radius-control)]" aria-label={t('home')}>
          <Logo />
        </Link>
        <nav aria-label={t('main')} className="flex items-center gap-1">
          <Link
            href="/hostels"
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-small font-medium text-fg transition-colors hover:bg-subtle"
          >
            <Search aria-hidden className="size-4 text-muted" />
            <span className="hidden sm:inline">{t('findHostels')}</span>
            <span className="sr-only sm:hidden">{t('findHostels')}</span>
          </Link>
          <Suspense>
            <LanguageSwitcher />
          </Suspense>
          <HeaderAccount />
        </nav>
      </div>
    </header>
  );
}
