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
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <header className="border-border mb-12 border-b pb-10">
        <p className="text-eyebrow text-accent-text flex items-center gap-3">
          <span aria-hidden className="gold-rule" />
          {t('eyebrow')}
        </p>
        <h1 className="text-h1 text-heading mt-4 sm:text-[3.25rem]">{title}</h1>
        <p className="text-small text-muted mt-2">
          {t('version', { version: publicEnv.termsVersion })}
        </p>
        <p className="text-muted mt-4">{intro}</p>
      </header>
      <div className="space-y-10">
        {sections.map((s, i) => (
          <section key={s.title} aria-labelledby={`s${i}`}>
            <h2 id={`s${i}`} className="text-h3">
              <span className="font-display text-accent-text me-3 text-xl italic">
                {String(i + 1).padStart(2, '0')}
              </span>
              {s.title}
            </h2>
            <p className="text-fg/90 mt-2 whitespace-pre-line">{s.body}</p>
          </section>
        ))}
      </div>
      {(publicEnv.contactName || publicEnv.contactPhone) && (
        <p className="border-accent bg-surface text-small mt-12 border-s-2 px-5 py-4">
          {t('contact')}{' '}
          <span className="font-medium">
            {publicEnv.contactName} <span>{publicEnv.contactPhone}</span>
          </span>
        </p>
      )}
    </article>
  );
}
