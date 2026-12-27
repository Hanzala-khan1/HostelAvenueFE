import { BedDouble, ShieldCheck, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';

import authRoom from '@/assets/photos/auth-room.jpg';
import { Logo } from '@/components/layout/logo';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getHostelCities } from '@/lib/api/endpoints/public';
import { cityLine } from '@/lib/utils/city-names';

/** In its own boundary, so the layout never waits for a fetch (see the `(site)` layout). */
async function CityNames() {
  const line = cityLine(await getHostelCities().catch(() => []));
  return line && <> · {line}</>;
}

/**
 * Login / signup / password screens. Desktop: split layout with a photographic brand panel.
 * Mobile: a short photo band above the form card.
 */
export default async function AuthLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Layouts render independently of pages, so each one sets the locale for static rendering.
  setRequestLocale((await params).locale as Locale);
  const t = await getTranslations('authLayout');
  const tn = await getTranslations('nav');
  const points = [
    { Icon: BedDouble, text: t('point1') },
    { Icon: ShieldCheck, text: t('point2') },
    { Icon: Sparkles, text: t('point3') },
  ];
  return (
    <div className="bg-bg grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-1">
      {/* Brand panel */}
      <aside className="bg-night text-night-fg relative min-h-56 overflow-hidden lg:sticky lg:top-0 lg:h-dvh lg:min-h-0">
        <Image
          src={authRoom}
          alt=""
          priority
          placeholder="blur"
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="absolute inset-0 size-full object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[rgb(16_28_44/0.95)] via-[rgb(16_28_44/0.6)] to-[rgb(16_28_44/0.45)]"
        />
        <div className="relative flex h-full flex-col px-5 pt-6 pb-24 sm:px-10 lg:px-14 lg:py-12">
          <Link
            href="/"
            aria-label={tn('home')}
            className="self-start rounded-[var(--radius-control)]"
          >
            <Logo inverse />
          </Link>
          <div className="mt-auto hidden max-w-md lg:block">
            <p className="text-eyebrow text-accent flex items-center gap-3">
              <span aria-hidden className="gold-rule" />
              {t('eyebrow')}
            </p>
            <p className="text-h1 mt-4 text-balance">
              {t.rich('title', { gold: (c) => <em className="text-gold">{c}</em> })}
            </p>
            <ul className="mt-8 space-y-4">
              {points.map(({ Icon, text }) => (
                <li key={text} className="text-night-fg/85 flex items-center gap-4">
                  <span className="border-accent/50 text-accent grid size-10 shrink-0 place-items-center rounded-full border">
                    <Icon aria-hidden className="size-4" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
            <p className="text-night-muted mt-12 border-t border-white/15 pt-6 text-xs tracking-[0.2em] uppercase">
              {t('eyebrow')}
              <Suspense>
                <CityNames />
              </Suspense>
            </p>
          </div>
        </div>
      </aside>

      {/* Form */}
      <div className="relative -mt-16 flex items-start justify-center px-4 pb-12 lg:mt-0 lg:items-center lg:px-10 lg:py-16">
        <main
          id="main"
          className="border-border bg-surface shadow-raised w-full max-w-md rounded-[var(--radius-card)] border p-6 motion-safe:animate-[rise_500ms_ease-out] sm:p-9 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
