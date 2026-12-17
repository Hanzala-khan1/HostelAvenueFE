import { useTranslations } from 'next-intl';

export function SkipLink() {
  const t = useTranslations('nav');
  return (
    <a
      href="#main"
      className="focus:bg-surface focus:shadow-raised sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius-control)] focus:px-4 focus:py-2"
    >
      {t('skipToContent')}
    </a>
  );
}
