import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  ClipboardList,
  Eye,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  Wallet,
} from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { HeroSearch } from '@/components/features/landing/hero-search';
import { SeatBoardPreview } from '@/components/features/landing/seat-board-preview';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { directionOf, type Locale } from '@/i18n/routing';
import { getCities } from '@/lib/api/endpoints/public';
import type { City } from '@/lib/api/types';
import { dashboardUrl, supportWhatsappUrl } from '@/lib/utils/links';

// Static landing page (FR-94), cities refreshed hourly.
export const revalidate = 3600;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: { absolute: `${t('siteName')} — ${t('tagline')}` },
    alternates: { canonical: `/${locale}`, languages: { ur: '/ur', en: '/en' } },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const cities: City[] = await getCities().catch(() => []);
  const demoUrl = supportWhatsappUrl(t('demoMessage'));
  const foundingUrl = supportWhatsappUrl(t('foundingMessage'));
  const Arrow = directionOf(locale) === 'rtl' ? ArrowLeft : ArrowRight;

  const steps = [
    { Icon: Search, title: t('how1Title'), text: t('how1Text') },
    { Icon: Eye, title: t('how2Title'), text: t('how2Text') },
    { Icon: Phone, title: t('how3Title'), text: t('how3Text') },
  ];
  const benefits = [
    { Icon: Wallet, title: t('benefit1Title'), text: t('benefit1Text') },
    { Icon: Eye, title: t('benefit2Title'), text: t('benefit2Text') },
    { Icon: ClipboardList, title: t('benefit3Title'), text: t('benefit3Text') },
  ];
  const pricingPoints = [t('price1'), t('price2'), t('price3'), t('price4')];
  const tiers = [
    { name: t('tierTrial'), seats: t('tierTrialSeats') },
    { name: t('tierBasic'), seats: t('tierBasicSeats') },
    { name: t('tierStandard'), seats: t('tierStandardSeats') },
    { name: t('tierPremium'), seats: t('tierPremiumSeats') },
  ];

  return (
    <>
      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden text-white">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgb(255_255_255/0.08)_1px,transparent_0)] [background-size:24px_24px]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-small font-medium ring-1 ring-white/20 backdrop-blur">
              <span className="size-2 rounded-full bg-seat-available ring-2 ring-white/40" />
              {t('eyebrow')}
            </p>
            <h1 className="text-display text-balance">{t('heroTitle')}</h1>
            <p className="mt-4 max-w-xl text-[1.0625rem] text-white/85">{t('heroSubtitle')}</p>
            <div className="mt-8 max-w-2xl">
              <HeroSearch cities={cities} />
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-small text-white/85">
              {[t('trust1'), t('trust2'), t('trust3')].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check aria-hidden className="size-4 text-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="hidden lg:block">
            <SeatBoardPreview />
          </div>
        </div>
      </section>

      {/* How it works (students) */}
      <section aria-labelledby="how" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="how" className="text-h1">
            {t('howTitle')}
          </h2>
          <p className="mt-2 text-muted">{t('howSubtitle')}</p>
        </div>
        <ol className="mt-10 grid gap-4 sm:grid-cols-3">
          {steps.map(({ Icon, title, text }, i) => (
            <li
              key={title}
              className="relative rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-card"
            >
              <span className="ltr-nums absolute end-5 top-4 text-h1 text-border-strong">{i + 1}</span>
              <span className="grid size-11 place-items-center rounded-[var(--radius-control)] bg-primary-soft text-primary-text">
                <Icon aria-hidden className="size-5" />
              </span>
              <h3 className="mt-4 text-h3">{title}</h3>
              <p className="mt-1.5 text-muted">{text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-[var(--radius-card)] bg-surface p-4 text-small shadow-card">
          <span className="font-medium">{t('legendTitle')}</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-seat-available" /> {t('legendAvailable')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-seat-next" /> {t('legendNext')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-full bg-seat-occupied" /> {t('legendOccupied')}
          </span>
        </div>
        <div className="mt-8 text-center">
          <Button asChild size="lg">
            <Link href="/hostels">
              {t('browseCta')}
              <Arrow aria-hidden className="size-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* For hostel owners */}
      <section id="owners" aria-labelledby="owners-title" className="scroll-mt-16 border-y border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="mb-3 text-small font-semibold tracking-wide text-primary-text uppercase">
                {t('ownerEyebrow')}
              </p>
              <h2 id="owners-title" className="text-h1 text-balance">
                {t('ownerTitle')}
              </h2>
              <p className="mt-3 text-muted">{t('ownerText')}</p>
              <div className="mt-7 flex flex-wrap gap-2">
                <Button asChild size="lg" variant="accent">
                  <a href={dashboardUrl('/register')}>{t('ownerTrialCta')}</a>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href={dashboardUrl('/login')}>{t('ownerLoginCta')}</a>
                </Button>
              </div>
              {demoUrl && (
                <a
                  href={demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-small font-medium text-primary-text hover:underline"
                >
                  <MessageCircle aria-hidden className="size-4" />
                  {t('demoCta')}
                </a>
              )}
            </div>
            <ul className="grid gap-3">
              {benefits.map(({ Icon, title, text }) => (
                <li
                  key={title}
                  className="flex gap-4 rounded-[var(--radius-card)] border border-border bg-bg p-5 transition-shadow duration-200 hover:shadow-card"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-[var(--radius-control)] bg-primary text-on-primary">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-h4">{title}</h3>
                    <p className="mt-1 text-small text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Pricing model + founding partner */}
          <div className="mt-14 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[var(--radius-card)] border border-border bg-bg p-6 sm:p-8">
              <h3 className="text-h2">{t('pricingTitle')}</h3>
              <p className="mt-1.5 text-muted">{t('pricingText')}</p>
              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {pricingPoints.map((p) => (
                  <li key={p} className="flex gap-2 text-small">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-seat-available-fg" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-[var(--radius-control)] border border-dashed border-border-strong bg-surface p-4">
                <p className="flex items-center gap-2 text-small font-semibold">
                  <CalendarClock aria-hidden className="size-4 text-primary-text" />
                  {t('pricingExampleTitle')}
                </p>
                <p className="mt-1.5 text-small text-muted">{t('pricingExample')}</p>
              </div>
              <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {tiers.map((tier) => (
                  <li key={tier.name} className="rounded-[var(--radius-control)] bg-surface p-3 text-center shadow-card">
                    <p className="text-small font-semibold">{tier.name}</p>
                    <p className="text-xs text-muted">{tier.seats}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted">{t('pricingRateNote')}</p>
            </div>

            <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-br from-accent to-accent-hover p-6 text-on-accent shadow-raised sm:p-8">
              <Sparkles aria-hidden className="absolute -end-4 -top-4 size-28 opacity-15" />
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/30 px-3 py-1 text-xs font-semibold">
                <BadgeCheck aria-hidden className="size-3.5" />
                {t('foundingBadge')}
              </p>
              <h3 className="mt-4 text-h2">{t('foundingTitle')}</h3>
              <ul className="mt-4 space-y-2 text-small">
                {[t('founding1'), t('founding2'), t('founding3')].map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              {foundingUrl ? (
                <Button asChild className="mt-6 bg-slate-900 text-white hover:bg-slate-800">
                  <a href={foundingUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle aria-hidden className="size-4" />
                    {t('foundingCta')}
                  </a>
                </Button>
              ) : (
                <Button asChild className="mt-6 bg-slate-900 text-white hover:bg-slate-800">
                  <a href={dashboardUrl('/register')}>{t('ownerTrialCta')}</a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="hero-gradient flex flex-col items-start justify-between gap-6 rounded-[20px] p-8 text-white shadow-raised sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-h2">{t('finalTitle')}</h2>
            <p className="mt-1 text-white/85">{t('finalText')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="lg" variant="inverse">
              <Link href="/hostels">{t('browseCta')}</Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="text-white hover:bg-white/15">
              <Link href="/signup">{t('finalSignup')}</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
