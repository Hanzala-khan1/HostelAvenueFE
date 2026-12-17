'use client';

import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { cn } from '@/lib/utils/cn';

type Tone = 'success' | 'error' | 'info';
interface ToastItem {
  id: number;
  tone: Tone;
  message: string;
}

const ToastContext = createContext<((message: string, tone?: Tone) => void) | null>(null);

let nextId = 1;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const t = useTranslations('common');

  const dismiss = useCallback(
    (id: number) => setItems((list) => list.filter((i) => i.id !== id)),
    [],
  );
  const show = useCallback(
    (message: string, tone: Tone = 'success') => {
      const id = nextId++;
      setItems((list) => [...list.slice(-2), { id, tone, message }]);
      setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );
  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-end sm:p-6"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role={item.tone === 'error' ? 'alert' : 'status'}
            className={cn(
              'border-border bg-surface shadow-overlay pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-[var(--radius-card)] border p-3.5',
              'animate-[pop-in_200ms_ease-out]',
            )}
          >
            {item.tone === 'error' ? (
              <AlertCircle aria-hidden className="text-danger-fg mt-0.5 size-5 shrink-0" />
            ) : (
              <CheckCircle2 aria-hidden className="text-seat-available-fg mt-0.5 size-5 shrink-0" />
            )}
            <p className="text-small text-fg flex-1">{item.message}</p>
            <button
              type="button"
              aria-label={t('close')}
              onClick={() => dismiss(item.id)}
              className="text-muted hover:bg-subtle -m-1 grid size-7 place-items-center rounded-full"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
