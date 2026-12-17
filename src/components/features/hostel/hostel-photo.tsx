import { Building2 } from 'lucide-react';
import Image from 'next/image';

import { publicEnv } from '@/config/env';
import { cn } from '@/lib/utils/cn';

/** True when next/image may load this URL (https + host in NEXT_PUBLIC_IMAGE_HOSTS). */
function isAllowed(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && publicEnv.imageHosts.includes(hostname);
  } catch {
    return false;
  }
}

/**
 * Hostel photo via next/image (lazy, responsive). Shows a calm placeholder when there is no
 * photo or the host is not allowed (e.g. the API's in-memory storage in local dev).
 */
export function HostelPhoto({
  url,
  alt,
  sizes,
  priority,
  className,
}: {
  url: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (!url || !isAllowed(url)) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'from-subtle via-bg to-accent-soft text-accent-text/50 grid place-items-center bg-gradient-to-br',
          className,
        )}
      >
        <Building2 aria-hidden className="size-10" strokeWidth={1.5} />
      </div>
    );
  }
  return (
    <div className={cn('bg-subtle relative overflow-hidden', className)}>
      <Image src={url} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
