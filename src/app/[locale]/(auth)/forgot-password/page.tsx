import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';

import { ForgotFormView } from '@/components/features/auth/forgot-form';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  return { title: t('forgotTitle'), robots: { index: false } };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('auth');
  return (
    <>
      <h1 className="text-h1">{t('forgotTitle')}</h1>
      <p className="text-muted mt-1 mb-6">{t('forgotText')}</p>
      <Suspense fallback={<Skeleton className="h-40" />}>
        <ForgotFormView />
      </Suspense>
      <p className="border-border text-small mt-6 border-t pt-5 text-center">
        <Link href="/login" className="text-primary-text font-medium hover:underline">
          {t('backToLogin')}
        </Link>
      </p>
    </>
  );
}
