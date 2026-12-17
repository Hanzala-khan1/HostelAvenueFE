import { publicEnv } from '@/config/env';

/** wa.me link to platform support with a pre-filled message (FR-96). null when not configured. */
export function supportWhatsappUrl(message: string): string | null {
  if (!publicEnv.supportWhatsapp) return null;
  return `https://wa.me/${publicEnv.supportWhatsapp}?text=${encodeURIComponent(message)}`;
}

/** Dashboard app URL for owners / wardens / admins (separate app). */
export function dashboardUrl(path: '' | '/login' | '/register' = ''): string {
  return `${publicEnv.dashboardUrl}${path}`;
}
