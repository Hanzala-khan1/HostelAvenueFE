import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  text?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'border-border-strong bg-surface flex flex-col items-center rounded-[var(--radius-card)] border border-dashed px-6 py-12 text-center',
        className,
      )}
    >
      <span className="bg-accent-soft text-accent-text ring-8 ring-accent-soft/40 mb-4 grid size-14 place-items-center rounded-full">
        <Icon aria-hidden className="size-6" />
      </span>
      <h2 className="text-h2 text-fg">{title}</h2>
      {text && <p className="text-muted mt-2 max-w-md">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
