import { setRequestLocale } from 'next-intl/server';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { SupportButton } from '@/components/layout/support-button';
import { SkipLink } from '@/components/layout/skip-link';
import type { Locale } from '@/i18n/routing';

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Layouts render independently of pages, so each one sets the locale for static rendering.
  setRequestLocale((await params).locale as Locale);
  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <SupportButton />
    </>
  );
}
