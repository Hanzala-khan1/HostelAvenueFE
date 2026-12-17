import { ChevronDown } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

const control = cn(
  'w-full rounded-[var(--radius-control)] border border-border-strong bg-surface text-fg',
  'placeholder:text-muted transition-[border-color,box-shadow] duration-150',
  'focus:border-primary focus:outline-none focus:ring-[3px] focus:ring-primary/20',
  'aria-invalid:border-danger aria-invalid:focus:ring-danger/20',
  'disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-70',
);

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, 'h-11 px-3', className)} {...props} />;
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(control, 'h-11 appearance-none ps-3 pe-9', className)} {...props} />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted"
      />
    </div>
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, 'min-h-24 p-3', className)} {...props} />;
}

export function Checkbox({
  className,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  return (
    <input
      type="checkbox"
      className={cn(
        'size-5 shrink-0 cursor-pointer rounded-[6px] border-border-strong accent-[var(--primary)]',
        className,
      )}
      {...props}
    />
  );
}
