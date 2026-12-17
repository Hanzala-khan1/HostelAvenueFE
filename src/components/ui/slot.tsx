import { cloneElement, isValidElement } from 'react';

import { cn } from '@/lib/utils/cn';

/** Minimal `asChild` helper: merges className onto the single child element. */
export function Slot({ className, children }: { className?: string; children: React.ReactNode }) {
  if (!isValidElement<{ className?: string }>(children)) return null;
  return cloneElement(children, { className: cn(className, children.props.className) });
}
