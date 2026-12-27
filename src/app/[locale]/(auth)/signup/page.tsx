import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';

import type { UniversityGroup } from '@/components/features/auth/occupation-fields';
import { SignupFormView } from '@/components/features/auth/signup-form';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getCities, getUniversities } from '@/lib/api/endpoints/public';
import { dashboardUrl } from '@/lib/utils/links';

type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<{ next?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  return { title: t('signupTitle'), robots: { index: false } };
}

async function loadUniversities(): Promise<UniversityGroup[]> {
  try {
    const cities = await getCities();
    return await Promise.all(
      cities.map(async (city) => ({ city, universities: await getUniversities(city.id) })),
    );
  } catch {
    return []; // the form still works with a typed university name
  }
}

export default async function SignupPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { next } = await searchParams;
  const t = await getTranslations('auth');
  const groups = (await loadUniversities()).filter((g) => g.universities.length > 0);
  return (
    <>
      <h1 className="text-h1">{t('signupTitle')}</h1>
      <p className="text-muted mt-1 mb-6">{t('signupSubtitle')}</p>
      <Suspense fallback={<Skeleton className="h-[40rem]" />}>
        <SignupFormView universityGroups={groups} />
      </Suspense>
      <p className="border-border text-small text-muted mt-6 border-t pt-5 text-center">
        {t('haveAccount')}{' '}
        <Link
          href={{ pathname: '/login', query: next ? { next } : {} }}
          className="text-primary-text font-semibold hover:underline"
        >
          {t('loginButton')}
        </Link>
      </p>
      <p className="text-muted mt-3 text-center text-xs">
        {t('ownerSignupNote')}{' '}
        <a
          href={dashboardUrl('/register')}
          className="text-primary-text font-medium hover:underline"
        >
          {t('ownerSignupLink')}
        </a>
      </p>
    </>
  );
}
