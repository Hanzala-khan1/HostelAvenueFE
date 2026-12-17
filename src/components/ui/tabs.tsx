'use client';

import { useRef } from 'react';

import { cn } from '@/lib/utils/cn';

/**
 * Segmented control / tab list with roving focus (arrow keys, Home / End).
 * Controlled: the caller keeps `value` (often in the URL).
 */
export function Tabs<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: React.ReactNode; icon?: React.ReactNode }[];
  label: string;
  className?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  const focusAt = (index: number) => {
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    if (!buttons?.length) return;
    const i = (index + buttons.length) % buttons.length;
    buttons[i]?.focus();
    const option = options[i];
    if (option) onChange(option.value);
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      className={cn('bg-subtle inline-flex rounded-[var(--radius-control)] p-1', className)}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') focusAt(index + 1);
              else if (e.key === 'ArrowLeft') focusAt(index - 1);
              else if (e.key === 'Home') focusAt(0);
              else if (e.key === 'End') focusAt(options.length - 1);
              else return;
              e.preventDefault();
            }}
            className={cn(
              'text-small inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-control)] px-3.5 font-medium transition-all duration-150',
              selected
                ? 'bg-surface text-fg shadow-card ring-1 ring-black/5'
                : 'text-muted hover:text-fg',
            )}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
