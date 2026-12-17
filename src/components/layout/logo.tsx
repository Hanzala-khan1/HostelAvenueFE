import { cn } from '@/lib/utils/cn';

/** Brand mark: a teal building tile + wordmark. */
export function Logo({ className, inverse }: { className?: string; inverse?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" aria-hidden className="size-8 shrink-0">
        <rect width="32" height="32" rx="9" fill={inverse ? '#ffffff' : 'var(--primary)'} />
        <path
          d="M9 24V12.5L16 8l7 4.5V24h-4.5v-5h-5v5H9Z"
          fill={inverse ? 'var(--primary)' : '#ffffff'}
        />
        <circle cx="16" cy="14" r="1.6" fill="var(--accent)" />
      </svg>
      <span
        className={cn(
          'ltr-nums text-[1.0625rem] font-bold tracking-tight',
          inverse ? 'text-white' : 'text-fg',
        )}
      >
        Hostel<span className={inverse ? 'text-white/80' : 'text-primary-text'}>Avenue</span>
      </span>
    </span>
  );
}
