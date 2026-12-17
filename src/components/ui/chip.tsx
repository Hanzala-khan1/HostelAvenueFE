import { Check } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

/** Toggle chip for filters (aria-pressed). */
export function Chip({
  selected,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-small font-medium whitespace-nowrap',
        'transition-colors duration-150',
        selected
          ? 'border-primary bg-primary-soft text-primary-text'
          : 'border-border-strong bg-surface text-fg hover:bg-subtle',
        className,
      )}
      {...props}
    >
      {selected && <Check aria-hidden className="size-3.5" />}
      {children}
    </button>
  );
}
