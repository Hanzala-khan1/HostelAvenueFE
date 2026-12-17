import { cn } from '@/lib/utils/cn';

/** Label + control + hint / error. Pass the same `id` to the control and `aria-describedby`. */
export function Field({
  id,
  label,
  error,
  hint,
  optionalLabel,
  className,
  children,
}: {
  id: string;
  label: React.ReactNode;
  error?: string;
  hint?: React.ReactNode;
  /** e.g. "(optional)" */
  optionalLabel?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-small font-medium text-fg">
        {label}
        {optionalLabel && <span className="ms-1 font-normal text-muted">({optionalLabel})</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-small text-danger-fg">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-small text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** aria props for a control inside <Field>. */
export function fieldAria(id: string, error?: string, hasHint?: boolean) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : hasHint ? `${id}-hint` : undefined,
  } as const;
}
