'use client';

import { useEffect, useId, useRef, useState } from 'react';

import { cn } from '@/lib/utils/cn';

/**
 * Accessible menu button: Enter/Space/ArrowDown open, arrows move, Esc closes and returns focus.
 * Items are rendered by the caller as <DropdownItem> (links or buttons).
 */
export function Dropdown({
  trigger,
  label,
  children,
  align = 'end',
}: {
  trigger: React.ReactNode;
  label: string;
  children: React.ReactNode;
  align?: 'start' | 'end';
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const items = () =>
    Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  useEffect(() => {
    if (!open) return;
    items()[0]?.focus();
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      list[(index + 1) % list.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      list[(index - 1 + list.length) % list.length]?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="hover:bg-subtle flex items-center gap-2 rounded-full p-1 transition-colors"
      >
        {trigger}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          onClick={() => setOpen(false)}
          className={cn(
            'border-border bg-surface shadow-raised absolute top-full z-50 mt-2 min-w-52 rounded-[var(--radius-card)] border p-1.5',
            'animate-[pop-in_150ms_ease-out]',
            align === 'end' ? 'end-0' : 'start-0',
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export const dropdownItemClass =
  'flex w-full items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2.5 text-start text-small text-fg outline-none transition-colors hover:bg-subtle focus-visible:bg-subtle';
