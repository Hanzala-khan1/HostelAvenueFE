'use client';

import { Check, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

/** FR-11 / FR-65: native share sheet on phones, copy link elsewhere. */
export function ShareButton({ url, title }: { url: string; title: string }) {
  const t = useTranslations('hostel');
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const shareUrl = (() => {
    try {
      const u = new URL(url);
      u.searchParams.set('from', 'share');
      return u.toString();
    } catch {
      return url;
    }
  })();

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        if (navigator.share) {
          try {
            await navigator.share({ title, url: shareUrl });
          } catch {
            /* dismissed */
          }
          return;
        }
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        toast(t('copied'));
        setTimeout(() => setCopied(false), 2000);
      }}
    >
      {copied ? (
        <Check aria-hidden className="size-4" />
      ) : (
        <Share2 aria-hidden className="size-4" />
      )}
      {t('share')}
    </Button>
  );
}
