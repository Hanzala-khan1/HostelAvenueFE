import { cn } from '@/lib/utils/cn';

const tones = {
  neutral: 'bg-subtle text-fg',
  primary: 'bg-primary-soft text-primary-text',
  accent: 'bg-accent-soft text-on-accent dark:text-accent',
  available: 'bg-seat-available-soft text-seat-available-fg',
  next: 'bg-seat-next-soft text-seat-next-fg',
  occupied: 'bg-seat-occupied-soft text-seat-occupied-fg',
  danger: 'bg-danger-soft text-danger-fg',
  glass: 'bg-white/90 text-fg shadow-card backdrop-blur dark:bg-surface/90',
} as const;

export type BadgeTone = keyof typeof tones;

export function Badge({
  tone = 'neutral',
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
