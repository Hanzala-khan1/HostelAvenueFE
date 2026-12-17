import { MessageCircle, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { publicEnv } from '@/config/env';
import { Link } from '@/i18n/navigation';
import { dashboardUrl, supportWhatsappUrl } from '@/lib/utils/links';

import { Logo } from './logo';

export function SiteFooter() {
  const t = useTranslations('footer');
  const whatsapp = supportWhatsappUrl(t('supportMessage'));
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1.4fr_1fr_1fr] sm:px-6">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-small text-muted">{t('about')}</p>
          {(publicEnv.contactName || publicEnv.contactPhone) && (
            <p className="text-small text-muted">
              {publicEnv.contactName}
              {publicEnv.contactPhone && (
                <a
                  href={`tel:${publicEnv.contactPhone}`}
                  className="ltr-nums ms-2 inline-flex items-center gap-1 text-fg hover:text-primary-text"
                >
                  <Phone aria-hidden className="size-3.5" />
                  {publicEnv.contactPhone}
                </a>
              )}
            </p>
          )}
        </div>
        <nav aria-label={t('students')} className="space-y-2.5 text-small">
          <h2 className="text-h4">{t('students')}</h2>
          <Link href="/hostels" className="block text-muted hover:text-fg">
            {t('findHostels')}
          </Link>
          <Link href="/signup" className="block text-muted hover:text-fg">
            {t('studentSignup')}
          </Link>
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-muted hover:text-fg"
            >
              <MessageCircle aria-hidden className="size-4" />
              {t('support')}
            </a>
          )}
        </nav>
        <nav aria-label={t('owners')} className="space-y-2.5 text-small">
          <h2 className="text-h4">{t('owners')}</h2>
          <a href={dashboardUrl('/register')} className="block text-muted hover:text-fg">
            {t('startTrial')}
          </a>
          <a href={dashboardUrl('/login')} className="block text-muted hover:text-fg">
            {t('ownerLogin')}
          </a>
          <Link href="/privacy" className="block text-muted hover:text-fg">
            {t('privacy')}
          </Link>
          <Link href="/terms" className="block text-muted hover:text-fg">
            {t('terms')}
          </Link>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted sm:px-6">
          {t('rights', { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
