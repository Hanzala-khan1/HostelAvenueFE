'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef } from 'react';

import { cn } from '@/lib/utils/cn';

/**
 * Modal built on the native <dialog> (focus trap, Esc, inert background for free).
 * Mobile: a bottom sheet. ≥ sm: a centred dialog.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
  dismissible = true,
}: {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  /** false = no close button, Esc and backdrop click do nothing (blocking dialogs). */
  dismissible?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();
  const t = useTranslations('common');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
      className={cn(
        'text-fg m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-visible bg-transparent p-0',
        'sm:m-auto sm:max-w-lg',
        'backdrop:bg-[#070b11]/55 backdrop:backdrop-blur-[3px] open:backdrop:animate-[fade-in_200ms_ease-out]',
      )}
    >
      <div
        className={cn(
          'border-border bg-surface shadow-overlay flex max-h-[92dvh] flex-col rounded-t-[20px] border',
          'animate-[sheet-up_250ms_cubic-bezier(0.2,0.8,0.2,1)] sm:animate-[pop-in_200ms_ease-out] sm:rounded-[var(--radius-card)]',
          className,
        )}
      >
        <div
          aria-hidden
          className="bg-border-strong mx-auto mt-2.5 h-1.5 w-10 rounded-full sm:hidden"
        />
        <header className="flex items-start gap-3 px-5 pt-4 pb-2 sm:px-6 sm:pt-6">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-h2 text-heading">
              {title}
            </h2>
            {description && (
              <p id={descId} className="text-small text-muted mt-1">
                {description}
              </p>
            )}
          </div>
          {dismissible && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t('close')}
              className="text-muted hover:bg-subtle hover:text-fg -me-2 grid size-10 shrink-0 place-items-center rounded-full transition-colors"
            >
              <X aria-hidden className="size-5" />
            </button>
          )}
        </header>
        {children && <div className="overflow-y-auto px-5 py-2 sm:px-6">{children}</div>}
        {footer && (
          <footer className="flex flex-col-reverse gap-2 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6 sm:pb-6">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}
