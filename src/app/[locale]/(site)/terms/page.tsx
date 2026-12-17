import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { LegalPage } from '@/components/features/legal/legal-page';
import type { Locale } from '@/i18n/routing';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'legal.terms' });
  return { title: t('title'), alternates: { canonical: `/${locale}/terms` } };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('legal.terms');
  const sections = t.raw('sections') as { title: string; body: string }[];
  return <LegalPage title={t('title')} intro={t('intro')} sections={sections} />;
}
