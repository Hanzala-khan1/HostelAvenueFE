import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
  className,
  titleAs: Title = 'h2',
}: {
  icon: LucideIcon;
  title: string;
  text?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  /** `h1` when the empty state is the whole page (404s), so every page has one `h1`. */
  titleAs?: 'h1' | 'h2';
}) {
  return (
    <div
      className={cn(
        'border-border-strong bg-surface flex flex-col items-center rounded-[var(--radius-card)] border border-dashed px-6 py-12 text-center',
        className,
      )}
    >
      <span className="bg-accent-soft text-accent-text ring-accent-soft/40 mb-4 grid size-14 place-items-center rounded-full ring-8">
        <Icon aria-hidden className="size-6" />
      </span>
      <Title className="text-h2 text-heading">{title}</Title>
      {text && <p className="text-muted mt-2 max-w-md">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
