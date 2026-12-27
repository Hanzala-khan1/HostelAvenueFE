import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { PublicPlans } from '@/lib/api/types';
import { formatRent } from '@/lib/utils/format';

/**
 * Pricing block of the landing page (FR-94). With prices from `GET /public/plans` it lists the
 * plans; until the Super Admin sets one (or when the API is down) it explains the model without
 * numbers.
 */
export function PricingPanel({ pricing }: { pricing: PublicPlans | null }) {
  const t = useTranslations('home');
  const live = pricing !== null && pricing.plans.length > 0;

  return (
    <div className="reveal border-border bg-bg rounded-[var(--radius-card)] border p-7 sm:p-10">
      <p className="text-eyebrow text-accent-text flex items-center gap-3">
        <span aria-hidden className="gold-rule" />
        {t('pricingEyebrow')}
      </p>
      <h3 className="text-h1 text-heading mt-4">{t('pricingTitle')}</h3>
      <p className="text-muted mt-3">{t('pricingText')}</p>
      {live ? <LivePrices pricing={pricing} /> : <PricingModel />}
    </div>
  );
}

function LivePrices({ pricing: { trialDays, plans, packages } }: { pricing: PublicPlans }) {
  const t = useTranslations('home');
  return (
    <>
      <ul className="border-border divide-border mt-8 divide-y overflow-hidden rounded-[var(--radius-card)] border">
        {trialDays !== null && (
          <li className="bg-night text-night-fg flex items-center justify-between gap-4 p-4 sm:px-5">
            <div>
              <p className="font-display text-xl font-medium">{t('tierTrial')}</p>
              <p className="text-night-fg/80 mt-0.5 text-xs">{t('trialFeatures')}</p>
            </div>
            <p className="text-accent shrink-0 text-end font-semibold">
              {t('trialDays', { count: trialDays })}
            </p>
          </li>
        )}
        {plans.map((plan) => (
          <li key={plan.code} className="bg-surface p-4 sm:px-5">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-display text-heading text-xl font-medium break-words">
                  {plan.name}
                </p>
                <p className="text-muted mt-0.5 text-xs">
                  {plan.maxSeats === null
                    ? t('planUnlimited')
                    : t('planMaxSeats', { count: plan.maxSeats })}
                </p>
                {plan.minBillableSeats > 1 && (
                  <p className="text-muted mt-0.5 text-xs">
                    {t('planMinSeats', { count: plan.minBillableSeats })}
                  </p>
                )}
              </div>
              <p className="shrink-0 text-end">
                <span className="ltr-nums text-heading block text-lg font-semibold">
                  {formatRent(plan.ratePerSeat)}
                </span>
                <span className="text-muted text-xs">{t('perSeatMonth')}</span>
              </p>
            </div>
            {plan.cityRates.length > 0 && (
              <ul className="text-muted mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {plan.cityRates.map((city) => (
                  <li key={city.citySlug}>
                    {city.cityNameEn}:{' '}
                    <span className="ltr-nums text-fg font-semibold">
                      {formatRent(city.ratePerSeat)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      {packages.length > 0 && (
        <div className="mt-8">
          <p className="text-small font-semibold">{t('packagesTitle')}</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {packages.map((p) => (
              <li key={p.prepayMonths} className="text-small flex gap-3">
                <Check aria-hidden className="text-accent-text mt-0.5 size-4 shrink-0" />
                {p.discountType === 'PERCENT'
                  ? t('packagePercent', { months: p.prepayMonths, percent: p.discountValue })
                  : t('packageFreeMonths', { months: p.prepayMonths, free: p.discountValue })}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="border-accent bg-surface mt-8 border-s-2 px-5 py-4">
        <p className="text-small font-semibold">{t('billingTitle')}</p>
        <p className="text-small text-muted mt-1">{t('billingText')}</p>
      </div>
    </>
  );
}

function PricingModel() {
  const t = useTranslations('home');
  const points = [t('price1'), t('price2'), t('price3'), t('price4')];
  const tiers = [
    { name: t('tierTrial'), seats: t('tierTrialSeats') },
    { name: t('tierBasic'), seats: t('tierBasicSeats') },
    { name: t('tierStandard'), seats: t('tierStandardSeats') },
    { name: t('tierPremium'), seats: t('tierPremiumSeats') },
  ];
  return (
    <>
      <ul className="mt-8 grid gap-3.5 sm:grid-cols-2">
        {points.map((p) => (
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
          <li key={tier.name} className={i === 0 ? 'bg-night text-night-fg p-4' : 'bg-surface p-4'}>
            <p className="font-display text-xl font-medium">{tier.name}</p>
            <p className={i === 0 ? 'text-accent mt-0.5 text-xs' : 'text-muted mt-0.5 text-xs'}>
              {tier.seats}
            </p>
          </li>
        ))}
      </ul>
      <p className="text-muted mt-5 text-xs">{t('pricingRateNote')}</p>
    </>
  );
}
