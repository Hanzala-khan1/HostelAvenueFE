import { useTranslations } from 'next-intl';

import { publicEnv } from '@/config/env';

type Section = { title: string; body: string };

/** FR-95 legal page: versioned sections from the message files (both languages). */
export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: Section[];
}) {
  const t = useTranslations('legal');
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8 border-b border-border pb-6">
        <h1 className="text-h1">{title}</h1>
        <p className="mt-2 text-small text-muted">
          {t('version', { version: publicEnv.termsVersion })}
        </p>
        <p className="mt-4 text-muted">{intro}</p>
      </header>
      <div className="space-y-8">
        {sections.map((s, i) => (
          <section key={s.title} aria-labelledby={`s${i}`}>
            <h2 id={`s${i}`} className="text-h3">
              <span className="ltr-nums me-2 text-muted">{i + 1}.</span>
              {s.title}
            </h2>
            <p className="mt-2 whitespace-pre-line text-fg/90">{s.body}</p>
          </section>
        ))}
      </div>
      {(publicEnv.contactName || publicEnv.contactPhone) && (
        <p className="mt-10 rounded-[var(--radius-card)] bg-surface p-4 text-small shadow-card">
          {t('contact')}{' '}
          <span className="font-medium">
            {publicEnv.contactName} <span className="ltr-nums">{publicEnv.contactPhone}</span>
          </span>
        </p>
      )}
    </article>
  );
}
