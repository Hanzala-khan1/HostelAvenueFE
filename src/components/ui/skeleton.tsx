import { cn } from '@/lib/utils/cn';

/** Loading placeholder with a soft shimmer (no spinners). */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn(
        'relative overflow-hidden rounded-[var(--radius-control)] bg-subtle',
        'after:absolute after:inset-0 after:-translate-x-full after:animate-[shimmer_1.4s_infinite]',
        'after:bg-gradient-to-r after:from-transparent after:via-white/40 after:to-transparent dark:after:via-white/5',
        'motion-reduce:after:hidden',
        className,
      )}
      {...props}
    />
  );
}
