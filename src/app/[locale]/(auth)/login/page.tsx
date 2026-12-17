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
      <h1 className="text-h2">{t('loginTitle')}</h1>
      <p className="mt-1 mb-6 text-muted">{t('loginSubtitle')}</p>
      <Suspense fallback={<Skeleton className="h-64" />}>
        <LoginFormView />
      </Suspense>
      <p className="mt-6 border-t border-border pt-5 text-center text-small text-muted">
        {t('noAccount')}{' '}
        <Link
          href={{ pathname: '/signup', query: next ? { next } : {} }}
          className="font-semibold text-primary-text hover:underline"
        >
          {t('createAccount')}
        </Link>
      </p>
      <p className="mt-3 text-center text-xs text-muted">
        {t('ownerLoginNote')}{' '}
        <a href={dashboardUrl('/login')} className="font-medium text-primary-text hover:underline">
          {t('ownerLoginLink')}
        </a>
      </p>
    </>
  );
}
