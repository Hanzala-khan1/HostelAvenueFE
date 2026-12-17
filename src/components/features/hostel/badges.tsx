import { BadgeCheck, Clock, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import type { Freshness, GenderType } from '@/lib/api/types';
import { formatRelativeDays } from '@/lib/utils/format';

export function GenderBadge({ type, glass }: { type: GenderType; glass?: boolean }) {
  const t = useTranslations('common');
  return (
    <Badge tone={glass ? 'glass' : 'primary'}>{type === 'BOYS' ? t('boys') : t('girls')}</Badge>
  );
}

export function VerifiedBadge({ glass }: { glass?: boolean }) {
  const t = useTranslations('hostel');
  return (
    <Badge tone={glass ? 'glass' : 'primary'}>
      <BadgeCheck aria-hidden className="size-3.5 text-primary-text" />
      {t('verified')}
    </Badge>
  );
}

export function FeaturedBadge() {
  const t = useTranslations('hostel');
  return (
    <Badge className="bg-accent text-on-accent">
      <Sparkles aria-hidden className="size-3.5" />
      {t('featured')}
    </Badge>
  );
}

/** FR-27 / FR-28: "Updated 2 days ago"; very old listings say "Confirm with owner". */
export function FreshnessLabel({
  updatedAt,
  freshness,
}: {
  updatedAt: string | null;
  freshness: Freshness;
}) {
  const t = useTranslations('hostel');
  const locale = useLocale();
  if (freshness === 'VERY_STALE' || !updatedAt) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-seat-next-fg">
        <Clock aria-hidden className="size-3.5" />
        {updatedAt ? t('confirmWithOwner') : t('neverUpdated')}
      </span>
    );
  }
  return (
    <span
      className={
        freshness === 'STALE'
          ? 'inline-flex items-center gap-1 text-xs text-seat-next-fg'
          : 'inline-flex items-center gap-1 text-xs text-muted'
      }
    >
      <Clock aria-hidden className="size-3.5" />
      {t('lastUpdated', { when: formatRelativeDays(updatedAt, locale) })}
    </span>
  );
}
