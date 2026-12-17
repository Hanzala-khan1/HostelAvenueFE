import { BadgeCheck, Clock, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';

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
      <BadgeCheck aria-hidden className="text-primary-text size-3.5" />
      {t('verified')}
    </Badge>
  );
}

export function FeaturedBadge() {
  const t = useTranslations('hostel');
  return (
    <Badge className="bg-night text-accent ring-accent/40 ring-1">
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
  if (freshness === 'VERY_STALE' || !updatedAt) {
    return (
      <span className="text-seat-next-fg inline-flex items-center gap-1 text-xs font-medium">
        <Clock aria-hidden className="size-3.5" />
        {updatedAt ? t('confirmWithOwner') : t('neverUpdated')}
      </span>
    );
  }
  return (
    <span
      className={
        freshness === 'STALE'
          ? 'text-seat-next-fg inline-flex items-center gap-1 text-xs'
          : 'text-muted inline-flex items-center gap-1 text-xs'
      }
    >
      <Clock aria-hidden className="size-3.5" />
      {t('lastUpdated', { when: formatRelativeDays(updatedAt) })}
    </span>
  );
}
