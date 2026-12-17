import { cn } from '@/lib/utils/cn';

/**
 * Brand lock-up modelled on the Hostel Avenue logo: a navy tile with the gold "HA" arch
 * monogram, and the serif wordmark "HOSTEL" over a spaced gold "AVENUE".
 */
export function Logo({
  className,
  inverse,
  compact,
}: {
  className?: string;
  /** On dark (midnight) surfaces. */
  inverse?: boolean;
  /** Mark only. */
  compact?: boolean;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark inverse={inverse} />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-[1.0625rem] font-semibold tracking-[0.14em]',
              inverse ? 'text-night-fg' : 'text-fg',
            )}
          >
            HOSTEL
          </span>
          <span className="text-accent mt-0.5 text-[0.5625rem] font-semibold tracking-[0.42em]">
            AVENUE
          </span>
        </span>
      )}
    </span>
  );
}

export function LogoMark({ inverse, className }: { inverse?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn('size-9 shrink-0', className)}>
      <defs>
        <linearGradient id="ha-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E2C994" />
          <stop offset="0.55" stopColor="#C6A56B" />
          <stop offset="1" stopColor="#A88A55" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={inverse ? '#F8F6F0' : '#101C2C'} />
      {/* Arch / roof */}
      <path
        d="M14.5 31V15.5a5.5 5.5 0 0 1 2.2-4.4L23 6.5l6.8 6.2V31"
        fill="none"
        stroke="url(#ha-gold)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* H */}
      <path
        d="M10 12v19M10 21.5h10M20 15v16"
        stroke={inverse ? '#101C2C' : '#F8F6F0'}
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      {/* A */}
      <path
        d="M19 31l6.5-17L32 31M21.6 25h7.8"
        fill="none"
        stroke="url(#ha-gold)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
