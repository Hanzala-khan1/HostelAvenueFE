import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

import { HeaderAccount } from './header-account';
import { HeaderShell } from './header-shell';
import { Logo } from './logo';

const navLink =
  'relative inline-flex h-10 items-center gap-2 px-3 text-[0.75rem] font-semibold tracking-[0.16em] text-fg/80 uppercase transition-colors hover:text-fg after:absolute after:inset-x-3 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:after:scale-x-100';

export function SiteHeader() {
  const t = useTranslations('nav');
  return (
    <HeaderShell>
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="me-auto rounded-[var(--radius-control)]" aria-label={t('home')}>
          <Logo />
        </Link>
        <nav aria-label={t('main')} className="flex items-center gap-1 sm:gap-2">
          <Link href="/hostels" className={navLink}>
            <Search aria-hidden className="size-4 sm:hidden" />
            <span className="sr-only sm:not-sr-only">{t('findHostels')}</span>
          </Link>
          <Link
            href={{ pathname: '/', hash: 'owners' }}
            className={cn(navLink, 'hidden md:inline-flex')}
          >
            {t('forOwners')}
          </Link>
          <span aria-hidden className="bg-border-strong mx-2 hidden h-5 w-px sm:block" />
          <HeaderAccount />
        </nav>
      </div>
    </HeaderShell>
  );
}
