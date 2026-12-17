import { MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { supportWhatsappUrl } from '@/lib/utils/links';

/** Floating WhatsApp help button (FR-96). Hidden when no support number is configured. */
export function SupportButton() {
  const t = useTranslations('footer');
  const href = supportWhatsappUrl(t('supportMessage'));
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('support')}
      className="shadow-raised fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 grid size-13 place-items-center rounded-full bg-[#25D366] text-white transition-transform duration-200 hover:scale-105 sm:end-6 sm:bottom-6 max-lg:[:root:has([data-sticky-bar])_&]:bottom-24"
    >
      <MessageCircle aria-hidden className="size-6" />
    </a>
  );
}
