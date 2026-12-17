import { Compass } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('notFound');
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 py-16">
        <EmptyState
          titleAs="h1"
          icon={Compass}
          title={t('title')}
          text={t('text')}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link href="/hostels">{t('findHostels')}</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/">{t('home')}</Link>
              </Button>
            </div>
          }
        />
      </main>
      <SiteFooter />
    </>
  );
}
