import { cn } from '@/lib/utils/cn';

import { Slot } from './slot';

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover active:scale-[0.98]',
  accent: 'bg-accent text-on-accent hover:bg-accent-hover hover:shadow-gold active:scale-[0.98]',
  outline:
    'border border-border-strong bg-transparent text-fg hover:border-primary hover:bg-primary hover:text-on-primary active:scale-[0.98]',
  ghost: 'text-fg hover:bg-subtle',
  soft: 'bg-primary-soft text-fg hover:bg-subtle',
  danger: 'bg-danger text-white shadow-card hover:brightness-110 active:scale-[0.98]',
  link: 'h-auto p-0 text-[length:inherit] tracking-normal normal-case font-semibold text-primary-text underline-offset-4 hover:underline',
  /** Solid light button on midnight surfaces. */
  inverse:
    'bg-night-fg text-night hover:bg-white active:scale-[0.98]',
  /** Translucent button on midnight surfaces. */
  glass:
    'border border-white/35 bg-white/[0.04] text-night-fg backdrop-blur-sm hover:border-white hover:bg-white hover:text-night active:scale-[0.98]',
} as const;

const sizes = {
  sm: 'h-9 px-4 text-[0.6875rem] tracking-[0.16em]',
  md: 'h-11 px-6 text-[0.75rem] tracking-[0.16em]',
  lg: 'h-[3.25rem] px-8 text-[0.8125rem] tracking-[0.18em]',
  icon: 'size-11',
} as const;

export type ButtonVariant = keyof typeof variants;

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: ButtonVariant; size?: keyof typeof sizes; className?: string } = {}) {
  return cn(
    'inline-flex shrink-0 items-center justify-center gap-2.5 rounded-[var(--radius-control)] font-semibold uppercase whitespace-nowrap',
    'transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-out motion-reduce:transform-none',
    'disabled:pointer-events-none disabled:opacity-55 aria-disabled:pointer-events-none aria-disabled:opacity-55',
    sizes[size],
    variants[variant],
    className,
  );
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: keyof typeof sizes;
  /** Render the single child (e.g. a Link) with button styles. */
  asChild?: boolean;
  loading?: boolean;
}

export function Button({
  variant,
  size,
  asChild,
  loading,
  className,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const classes = buttonClasses({ variant, size, className });
  if (asChild) return <Slot className={classes}>{children}</Slot>;
  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span
          aria-hidden
          className="size-4 animate-spin rounded-full border-2 border-current border-e-transparent motion-reduce:animate-none"
        />
      )}
      {children}
    </button>
  );
}
