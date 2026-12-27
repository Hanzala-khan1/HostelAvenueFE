import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { buttonClasses } from '@/components/ui/button';
import { publicEnv } from '@/config/env';
import { Link } from '@/i18n/navigation';
import type { HostelCity } from '@/lib/api/types';
import { cityLine, citySentence } from '@/lib/utils/city-names';
import { dashboardUrl, supportWhatsappUrl } from '@/lib/utils/links';

import { Logo } from './logo';

const linkClass =
  'text-night-muted hover:text-night-fg inline-block py-1 transition-colors duration-300';
const headingClass = 'text-eyebrow text-accent mb-4';

/** `cities` is missing on the not-found page, which cannot fetch (client component tree). */
export function SiteFooter({ cities = [] }: { cities?: HostelCity[] }) {
  const t = useTranslations('footer');
  const whatsapp = supportWhatsappUrl(t('supportMessage'));
  return (
    <footer className="bg-night text-night-fg relative mt-auto overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Tagline band */}
        <div className="flex flex-col gap-8 border-b border-white/10 py-14 sm:py-16 md:flex-row md:items-end md:justify-between">
          <p className="font-display max-w-xl text-[2.25rem] leading-[1.08] font-medium text-balance sm:text-[2.75rem]">
            {t.rich('tagline', { gold: (c) => <em className="text-gold">{c}</em> })}
          </p>
          <Link href="/hostels" className={buttonClasses({ variant: 'accent', size: 'lg' })}>
            {t('findHostels')}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>

        <div className="text-small grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="space-y-5">
            <Logo inverse />
            <p className="text-night-muted max-w-xs">
              {t('about', { cities: citySentence(cities, t('moreCities')) ?? t('allCities') })}
            </p>
            {(publicEnv.contactName || publicEnv.contactPhone) && (
              <p className="text-night-muted">
                {publicEnv.contactName}
                {publicEnv.contactPhone && (
                  <a
                    href={`tel:${publicEnv.contactPhone}`}
                    className="text-night-fg hover:text-accent ltr-nums ms-2 inline-flex items-center gap-1.5"
                  >
                    <Phone aria-hidden className="size-3.5" />
                    {publicEnv.contactPhone}
                  </a>
                )}
              </p>
            )}
          </div>
          <nav aria-label={t('students')}>
            <h2 className={headingClass}>{t('students')}</h2>
            <ul className="space-y-1.5">
              <li>
                <Link href="/hostels" className={linkClass}>
                  {t('findHostels')}
                </Link>
              </li>
              <li>
                <Link href="/signup" className={linkClass}>
                  {t('studentSignup')}
                </Link>
              </li>
              <li>
                <Link href="/login" className={linkClass}>
                  {t('studentLogin')}
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label={t('owners')}>
            <h2 className={headingClass}>{t('owners')}</h2>
            <ul className="space-y-1.5">
              <li>
                <a href={dashboardUrl('/register')} className={linkClass}>
                  {t('startTrial')}
                </a>
              </li>
              <li>
                <a href={dashboardUrl('/login')} className={linkClass}>
                  {t('ownerLogin')}
                </a>
              </li>
            </ul>
          </nav>
          <nav aria-label={t('help')}>
            <h2 className={headingClass}>{t('help')}</h2>
            <ul className="space-y-1.5">
              {whatsapp && (
                <li>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${linkClass} inline-flex items-center gap-1.5`}
                  >
                    <MessageCircle aria-hidden className="size-4" />
                    {t('support')}
                  </a>
                </li>
              )}
              <li>
                <Link href="/privacy" className={linkClass}>
                  {t('privacy')}
                </Link>
              </li>
              <li>
                <Link href="/terms" className={linkClass}>
                  {t('terms')}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="text-night-muted mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs sm:px-6 lg:px-8">
          <p>{t('rights', { year: new Date().getFullYear() })}</p>
          <p className="tracking-[0.2em] uppercase">{cityLine(cities) ?? t('allCities')}</p>
        </div>
      </div>
    </footer>
  );
}
