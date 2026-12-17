import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ClipboardList,
  Eye,
  MessageCircle,
  Wallet,
} from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import bedroomLight from '@/assets/photos/bedroom-light.jpg';
import bunkRoom from '@/assets/photos/bunk-room.jpg';
import cozyBed from '@/assets/photos/cozy-bed.jpg';
import dining from '@/assets/photos/dining.jpg';
import heroRoom from '@/assets/photos/hero-room.jpg';
import lounge from '@/assets/photos/lounge.jpg';
import students from '@/assets/photos/students.jpg';
import suite from '@/assets/photos/suite.jpg';
import { FacilityIcon } from '@/components/features/hostel/facility-icon';
import { HostelCard } from '@/components/features/hostel/hostel-card';
import { HeroSearch } from '@/components/features/landing/hero-search';
import { SeatBoardPreview } from '@/components/features/landing/seat-board-preview';
import { SectionHeading } from '@/components/ui/section-heading';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getCities, getFacilities, searchHostels } from '@/lib/api/endpoints/public';
import type { City, FacilityOption, FinderCard } from '@/lib/api/types';
import { localName } from '@/lib/utils/format';
import { dashboardUrl, supportWhatsappUrl } from '@/lib/utils/links';

// Landing page (FR-94), ISR. Next.js uses the shortest revalidate of the page's fetches, and the
// featured-hostels query (finder) revalidates every 60 s, so the page does too.
export const revalidate = 60;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: { absolute: `${t('siteName')} — ${t('tagline')}` },
    alternates: { canonical: '/' },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');

  const [cities, facilities] = await Promise.all([
    getCities().catch((): City[] => []),
    getFacilities().catch((): FacilityOption[] => []),
  ]);
  const firstCity = cities[0];
  const featured: FinderCard[] = firstCity
    ? await searchHostels({ city: firstCity.slug, limit: 3 })
        .then((page) => page.data)
        .catch(() => [])
    : [];
  const filterable = facilities.filter((f) => f.isFilterable).slice(0, 8);

  const demoUrl = supportWhatsappUrl(t('demoMessage'));
  const foundingUrl = supportWhatsappUrl(t('foundingMessage'));

  const steps = [
    { image: lounge, title: t('how1Title'), text: t('how1Text') },
    { image: bunkRoom, title: t('how2Title'), text: t('how2Text') },
    { image: dining, title: t('how3Title'), text: t('how3Text') },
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
      {/* ── Hero: full-bleed photograph under the transparent header ─────────── */}
      <section className="bg-night text-night-fg relative -mt-[4.5rem] overflow-hidden">
        <Image
          src={heroRoom}
          alt=""
          priority
          placeholder="blur"
          sizes="100vw"
          className="absolute inset-0 size-full object-cover motion-safe:animate-[ken-burns_14s_ease-out_both]"
        />
        <div aria-hidden className="photo-scrim absolute inset-0" />
        <div className="relative mx-auto flex min-h-[min(100svh,58rem)] max-w-7xl flex-col justify-end px-4 pt-32 pb-10 sm:px-6 sm:pb-14 lg:px-8 lg:pb-16">
          <div className="max-w-3xl motion-safe:animate-[rise_900ms_cubic-bezier(.2,.7,.2,1)_both]">
            <p className="text-eyebrow text-accent flex items-center gap-3">
              <span aria-hidden className="gold-rule" />
              {t('eyebrow')}
            </p>
            <h1 className="text-display mt-5 text-balance">
              {t.rich('heroTitle', { gold: (chunks) => <em className="text-gold">{chunks}</em> })}
            </h1>
            <p className="text-night-fg/80 mt-6 max-w-xl text-[1.0625rem] leading-relaxed sm:text-lg">
              {t('heroSubtitle')}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="accent">
                <Link href="/hostels">
                  {t('heroCta')}
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="glass">
                <Link href={{ pathname: '/', hash: 'owners' }}>{t('heroOwnerCta')}</Link>
              </Button>
            </div>
          </div>

          <div className="mt-12 motion-safe:animate-[rise_900ms_200ms_cubic-bezier(.2,.7,.2,1)_both] sm:mt-16">
            <HeroSearch cities={cities} />
            <ul className="text-small text-night-fg/80 mt-5 flex flex-wrap gap-x-7 gap-y-2">
              {[t('trust1'), t('trust2'), t('trust3')].map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <Check aria-hidden className="text-accent size-3.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Introduction ─────────────────────────────────────────────────────── */}
      <section
        aria-labelledby="intro"
        className="mx-auto max-w-7xl px-4 pt-24 pb-28 sm:px-6 sm:pt-32 sm:pb-36 lg:px-8"
      >
        <div className="grid items-center gap-20 lg:grid-cols-2">
          <div className="reveal relative order-2 lg:order-1">
            <div className="relative ms-auto aspect-[4/5] w-[86%] overflow-hidden rounded-[var(--radius-card)]">
              <Image
                src={suite}
                alt=""
                placeholder="blur"
                sizes="(min-width: 1024px) 40vw, 86vw"
                className="size-full object-cover"
              />
            </div>
            <div className="border-bg shadow-raised absolute start-0 -bottom-10 w-[46%] overflow-hidden rounded-[var(--radius-card)] border-[6px]">
              <Image
                src={cozyBed}
                alt=""
                placeholder="blur"
                sizes="(min-width: 1024px) 22vw, 46vw"
                className="aspect-square size-full object-cover"
              />
            </div>
            <div
              aria-hidden
              className="border-accent/60 absolute -end-4 -top-4 hidden size-32 border-e border-t sm:block"
            />
          </div>

          <div className="reveal order-1 lg:order-2">
            <SectionHeading
              id="intro"
              eyebrow={t('introEyebrow')}
              title={t('introTitle')}
              lead={t('introText')}
            />
            <ul className="mt-9 space-y-4">
              {[t('introPoint1'), t('introPoint2'), t('introPoint3')].map((item) => (
                <li key={item} className="flex gap-4">
                  <span className="border-accent/60 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border">
                    <Check aria-hidden className="text-accent-text size-3" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Button asChild size="lg">
                <Link href="/hostels">{t('browseCta')}</Link>
              </Button>
              <Link
                href="/signup"
                className="text-small text-primary-text font-semibold underline-offset-4 hover:underline"
              >
                {t('finalSignup')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Featured hostels (live data) ─────────────────────────────────────── */}
      {featured.length > 0 && firstCity && (
        <section aria-labelledby="featured" className="border-border bg-surface border-y">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-28 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading
                id="featured"
                eyebrow={t('featuredEyebrow')}
                title={t('featuredTitle')}
                lead={t('featuredText', { city: localName(firstCity) })}
              />
              <Link
                href={{ pathname: '/hostels', query: { city: firstCity.slug } }}
                className="group text-primary-text inline-flex items-center gap-2 text-[0.75rem] font-semibold tracking-[0.18em] uppercase"
              >
                {t('featuredAll')}
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((hostel) => (
                <div key={hostel.id} className="reveal flex">
                  <HostelCard hostel={hostel} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── How it works ─────────────────────────────────────────────────────── */}
      <section
        aria-labelledby="how"
        className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8"
      >
        <SectionHeading
          id="how"
          eyebrow={t('howEyebrow')}
          title={t('howTitle')}
          lead={t('howSubtitle')}
          center
        />
        <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-6 lg:gap-8">
          {steps.map(({ image, title, text }, i) => (
            <li key={title} className="reveal group">
              <div className="relative overflow-hidden rounded-[var(--radius-card)]">
                <Image
                  src={image}
                  alt=""
                  placeholder="blur"
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transform-none md:aspect-[3/4]"
                />
                <div
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[rgb(16_28_44/0.45)] to-transparent"
                />
                <span
                  aria-hidden
                  className="font-display absolute start-5 top-3 text-[3.5rem] leading-none font-medium text-white italic"
                >
                  0{i + 1}
                </span>
              </div>
              <h3 className="font-display text-heading mt-6 text-[1.75rem] leading-tight font-medium">
                {title}
              </h3>
              <p className="text-muted mt-2">{text}</p>
            </li>
          ))}
        </ol>

        <div className="border-border mt-16 flex flex-col items-center gap-8 border-t pt-10 md:flex-row md:justify-between">
          <div className="text-small flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            <span className="text-eyebrow text-muted">{t('legendTitle')}</span>
            {(
              [
                ['bg-seat-available', t('legendAvailable')],
                ['bg-seat-next', t('legendNext')],
                ['bg-seat-occupied', t('legendOccupied')],
              ] as const
            ).map(([dot, label]) => (
              <span key={label} className="inline-flex items-center gap-2">
                <span className={`size-2.5 rounded-full ${dot}`} />
                {label}
              </span>
            ))}
          </div>
          <Button asChild variant="outline">
            <Link href="/hostels">
              {t('browseCta')}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* ── Facilities + seat board ──────────────────────────────────────────── */}
      <section
        aria-labelledby="facilities"
        className="night-gradient text-night-fg relative overflow-hidden"
      >
        <div aria-hidden className="night-texture absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-4 py-24 sm:px-6 sm:py-32 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <SectionHeading
              id="facilities"
              eyebrow={t('amenitiesEyebrow')}
              title={t('amenitiesTitle')}
              lead={t('amenitiesText')}
              inverse
            />
            {filterable.length > 0 && firstCity && (
              <ul className="mt-12 grid grid-cols-2 border-s border-t border-white/10 sm:grid-cols-4">
                {filterable.map((f) => (
                  <li key={f.id} className="border-e border-b border-white/10">
                    <Link
                      href={{
                        pathname: '/hostels',
                        query: { city: firstCity.slug, facilities: f.code },
                      }}
                      className="group flex h-full flex-col items-start gap-4 p-5 transition-colors duration-300 hover:bg-white/[0.05]"
                    >
                      <span className="border-accent/50 text-accent group-hover:bg-accent group-hover:text-night grid size-11 place-items-center rounded-full border transition-colors duration-300">
                        <FacilityIcon icon={f.icon} className="size-[1.125rem]" />
                      </span>
                      <span className="text-small font-medium">{localName(f)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="mx-auto hidden w-full max-w-md lg:block">
            <SeatBoardPreview />
          </div>
        </div>
      </section>

      {/* ── Locations ────────────────────────────────────────────────────────── */}
      {cities.length > 0 && (
        <section
          aria-labelledby="cities"
          className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8"
        >
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <SectionHeading
              id="cities"
              eyebrow={t('citiesEyebrow')}
              title={t('citiesTitle')}
              lead={t('citiesText')}
            />
            <ul className="border-border border-t">
              {cities.map((city, i) => (
                <li key={city.id} className="reveal border-border border-b">
                  <Link
                    href={{ pathname: '/hostels', query: { city: city.slug } }}
                    className="group flex items-center gap-5 py-6 sm:gap-6 sm:py-8"
                  >
                    <span className="font-display text-accent-text ltr-nums w-8 text-lg italic">
                      0{i + 1}
                    </span>
                    <span className="font-display text-heading flex-1 text-[2rem] leading-none font-medium transition-transform duration-300 group-hover:translate-x-2 motion-reduce:transform-none sm:text-[2.75rem]">
                      {localName(city)}
                    </span>
                    <span className="text-muted group-hover:text-fg hidden text-[0.6875rem] font-semibold tracking-[0.18em] uppercase transition-colors sm:inline">
                      {t('cityExplore')}
                    </span>
                    <span className="border-border-strong group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary grid size-11 shrink-0 place-items-center rounded-full border transition-colors duration-300">
                      <ArrowUpRight aria-hidden className="size-4" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── For hostel owners ────────────────────────────────────────────────── */}
      <section
        id="owners"
        aria-labelledby="owners-title"
        className="border-border bg-surface scroll-mt-20 border-t"
      >
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center lg:gap-20">
            <div>
              <SectionHeading
                id="owners-title"
                eyebrow={t('ownerEyebrow')}
                title={t('ownerTitle')}
                lead={t('ownerText')}
              />
              <ul className="divide-border border-border mt-10 divide-y border-y">
                {benefits.map(({ Icon, title, text }) => (
                  <li key={title} className="flex gap-5 py-6">
                    <span className="border-accent/60 text-accent-text grid size-11 shrink-0 place-items-center rounded-full border">
                      <Icon aria-hidden className="size-[1.125rem]" />
                    </span>
                    <div>
                      <h3 className="text-h3 text-heading">{title}</h3>
                      <p className="text-small text-muted mt-1">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex flex-wrap gap-3">
                <Button asChild size="lg">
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
                  className="text-small text-primary-text mt-6 inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline"
                >
                  <MessageCircle aria-hidden className="size-4" />
                  {t('demoCta')}
                </a>
              )}
            </div>
            <div className="reveal relative hidden lg:block">
              <div className="overflow-hidden rounded-[var(--radius-card)]">
                <Image
                  src={bedroomLight}
                  alt=""
                  placeholder="blur"
                  sizes="45vw"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div
                aria-hidden
                className="border-accent/60 absolute -start-4 -bottom-4 size-32 border-s border-b"
              />
            </div>
          </div>

          {/* Pricing model + founding partner offer */}
          <div className="mt-24 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="reveal border-border bg-bg rounded-[var(--radius-card)] border p-7 sm:p-10">
              <p className="text-eyebrow text-accent-text flex items-center gap-3">
                <span aria-hidden className="gold-rule" />
                {t('pricingEyebrow')}
              </p>
              <h3 className="text-h1 text-heading mt-4">{t('pricingTitle')}</h3>
              <p className="text-muted mt-3">{t('pricingText')}</p>
              <ul className="mt-8 grid gap-3.5 sm:grid-cols-2">
                {pricingPoints.map((p) => (
                  <li key={p} className="text-small flex gap-3">
                    <Check aria-hidden className="text-accent-text mt-0.5 size-4 shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="border-accent bg-surface mt-8 border-s-2 px-5 py-4">
                <p className="text-small font-semibold">{t('pricingExampleTitle')}</p>
                <p className="text-small text-muted mt-1">{t('pricingExample')}</p>
              </div>
              <ul className="border-border bg-border mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] border sm:grid-cols-4">
                {tiers.map((tier, i) => (
                  <li
                    key={tier.name}
                    className={i === 0 ? 'bg-night text-night-fg p-4' : 'bg-surface p-4'}
                  >
                    <p className="font-display text-xl font-medium">{tier.name}</p>
                    <p
                      className={
                        i === 0 ? 'text-accent mt-0.5 text-xs' : 'text-muted mt-0.5 text-xs'
                      }
                    >
                      {tier.seats}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="text-muted mt-5 text-xs">{t('pricingRateNote')}</p>
            </div>

            <div className="reveal night-gradient text-night-fg ring-accent/30 relative flex flex-col overflow-hidden rounded-[var(--radius-card)] p-7 ring-1 sm:p-10">
              <p className="border-accent/50 text-accent inline-flex items-center gap-2 self-start border px-3 py-1.5 text-[0.6875rem] font-semibold tracking-[0.2em] uppercase">
                <BadgeCheck aria-hidden className="size-3.5" />
                {t('foundingBadge')}
              </p>
              <h3 className="text-h1 mt-6">{t('foundingTitle')}</h3>
              <ul className="text-small text-night-fg/85 mt-6 space-y-3.5">
                {[t('founding1'), t('founding2'), t('founding3')].map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check aria-hidden className="text-accent mt-0.5 size-4 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-10">
                <Button asChild variant="accent">
                  {foundingUrl ? (
                    <a href={foundingUrl} target="_blank" rel="noopener noreferrer">
                      <MessageCircle aria-hidden className="size-4" />
                      {t('foundingCta')}
                    </a>
                  ) : (
                    <a href={dashboardUrl('/register')}>{t('ownerTrialCta')}</a>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Final CTA over photography ───────────────────────────────────────── */}
      <section className="bg-night text-night-fg relative overflow-hidden">
        <Image
          src={students}
          alt=""
          placeholder="blur"
          sizes="100vw"
          className="absolute inset-0 size-full object-cover"
        />
        <div aria-hidden className="absolute inset-0 bg-[rgb(16_28_44/0.74)]" />
        <div className="reveal relative mx-auto max-w-3xl px-4 py-28 text-center sm:px-6 sm:py-36">
          <p className="text-eyebrow text-accent flex items-center justify-center gap-3">
            <span aria-hidden className="gold-rule" />
            {t('finalEyebrow')}
            <span aria-hidden className="gold-rule" />
          </p>
          <h2 className="text-h1 mt-5 text-balance sm:text-[3.5rem]">{t('finalTitle')}</h2>
          <p className="text-night-fg/80 mt-4 text-lg">{t('finalText')}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="accent">
              <Link href="/hostels">{t('browseCta')}</Link>
            </Button>
            <Button asChild size="lg" variant="glass">
              <Link href="/signup">{t('finalSignup')}</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
