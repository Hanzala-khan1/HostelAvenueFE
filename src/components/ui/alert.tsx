import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

const tones = {
  info: { box: 'border-primary/25 bg-primary-soft/60 text-fg', Icon: Info, icon: 'text-primary-text' },
  success: {
    box: 'border-seat-available/30 bg-seat-available-soft text-fg',
    Icon: CheckCircle2,
    icon: 'text-seat-available-fg',
  },
  error: { box: 'border-danger/30 bg-danger-soft text-fg', Icon: AlertCircle, icon: 'text-danger-fg' },
} as const;

export function Alert({
  tone = 'info',
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { tone?: keyof typeof tones }) {
  const { box, Icon, icon } = tones[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-[var(--radius-control)] border p-3 text-small', box, className)}
      {...props}
    >
      <Icon aria-hidden className={cn('mt-0.5 size-4 shrink-0', icon)} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
