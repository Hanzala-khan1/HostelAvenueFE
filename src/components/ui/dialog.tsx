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
        'm-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-visible bg-transparent p-0 text-fg',
        'sm:m-auto sm:max-w-lg',
        'backdrop:bg-slate-950/50 backdrop:backdrop-blur-[2px] open:backdrop:animate-[fade-in_200ms_ease-out]',
      )}
    >
      <div
        className={cn(
          'flex max-h-[92dvh] flex-col rounded-t-[20px] border border-border bg-surface shadow-overlay',
          'animate-[sheet-up_250ms_cubic-bezier(0.2,0.8,0.2,1)] sm:animate-[pop-in_200ms_ease-out] sm:rounded-[var(--radius-card)]',
          className,
        )}
      >
        <div aria-hidden className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-border-strong sm:hidden" />
        <header className="flex items-start gap-3 px-5 pt-4 pb-2 sm:px-6 sm:pt-6">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-h3">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1 text-small text-muted">
                {description}
              </p>
            )}
          </div>
          {dismissible && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t('close')}
              className="-me-2 grid size-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-subtle hover:text-fg"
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
