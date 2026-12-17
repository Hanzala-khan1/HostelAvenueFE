import { useTranslations } from 'next-intl';
import { Suspense } from 'react';

import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { Logo } from '@/components/layout/logo';
import { Link } from '@/i18n/navigation';

/** Focused layout for login / signup / password screens. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = useTranslations('nav');
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <div aria-hidden className="hero-gradient h-44 sm:h-56" />
      <div className="mx-auto -mt-36 flex w-full max-w-md flex-1 flex-col px-4 pb-10 sm:-mt-44">
        <div className="mb-5 flex items-center justify-between">
          <Link href="/" aria-label={t('home')} className="rounded-[var(--radius-control)]">
            <Logo inverse />
          </Link>
          <Suspense>
            <LanguageSwitcher className="text-white hover:bg-white/15 [&_svg]:text-white/80" />
          </Suspense>
        </div>
        <main
          id="main"
          className="rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-raised sm:p-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
