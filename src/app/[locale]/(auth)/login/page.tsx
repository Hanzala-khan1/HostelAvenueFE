import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';

import { LoginFormView } from '@/components/features/auth/login-form';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { dashboardUrl } from '@/lib/utils/links';

type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<{ next?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  return { title: t('loginTitle'), robots: { index: false } };
}

export default async function LoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { next } = await searchParams;
  const t = await getTranslations('auth');
  return (
    <>
      <h1 className="text-h1">{t('loginTitle')}</h1>
      <p className="text-muted mt-1 mb-6">{t('loginSubtitle')}</p>
      <Suspense fallback={<Skeleton className="h-64" />}>
        <LoginFormView />
      </Suspense>
      <p className="border-border text-small text-muted mt-6 border-t pt-5 text-center">
        {t('noAccount')}{' '}
        <Link
          href={{ pathname: '/signup', query: next ? { next } : {} }}
          className="text-primary-text font-semibold hover:underline"
        >
          {t('createAccount')}
        </Link>
      </p>
      <p className="text-muted mt-3 text-center text-xs">
        {t('ownerLoginNote')}{' '}
        <a href={dashboardUrl('/login')} className="text-primary-text font-medium hover:underline">
          {t('ownerLoginLink')}
        </a>
      </p>
    </>
  );
}
