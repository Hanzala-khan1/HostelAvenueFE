import { cn } from '@/lib/utils/cn';

import { Slot } from './slot';

const variants = {
  primary:
    'bg-primary text-on-primary shadow-card hover:bg-primary-hover active:scale-[0.98]',
  accent: 'bg-accent text-on-accent shadow-card hover:bg-accent-hover active:scale-[0.98]',
  outline:
    'border border-border-strong bg-surface text-fg hover:bg-subtle active:scale-[0.98]',
  ghost: 'text-fg hover:bg-subtle',
  soft: 'bg-primary-soft text-primary-text hover:brightness-95',
  danger: 'bg-danger text-white hover:brightness-95 active:scale-[0.98]',
  link: 'h-auto p-0 text-primary-text underline-offset-4 hover:underline',
  inverse: 'bg-white text-primary shadow-card hover:bg-white/90 active:scale-[0.98]',
} as const;

const sizes = {
  sm: 'h-9 px-3 text-small',
  md: 'h-11 px-4',
  lg: 'h-12 px-6 text-[1.0625rem]',
  icon: 'size-11',
} as const;

export type ButtonVariant = keyof typeof variants;

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: ButtonVariant; size?: keyof typeof sizes; className?: string } = {}) {
  return cn(
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] font-medium',
    'transition-[background-color,box-shadow,transform,filter] duration-150 ease-out',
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
