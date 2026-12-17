'use client';

import { useEffect, useState } from 'react';

import { usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

/**
 * Sticky header frame. On the landing page it floats transparent over the hero photo and turns
 * solid ivory once the page scrolls; everywhere else it is solid from the start.
 */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const overHero = usePathname() === '/';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!overHero) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overHero]);

  const clear = overHero && !scrolled;
  return (
    <header
      data-clear={clear || undefined}
      className={cn(
        'group/header sticky top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300',
        clear
          ? 'header-clear border-b border-white/10 bg-transparent'
          : 'border-border bg-bg/90 border-b shadow-[0_1px_0_rgb(var(--shadow-color)/0.02)] backdrop-blur-xl backdrop-saturate-150',
      )}
    >
      {children}
    </header>
  );
}
