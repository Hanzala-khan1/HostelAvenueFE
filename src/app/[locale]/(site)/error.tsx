'use client';

import { ErrorView } from '@/components/layout/error-view';

/** Errors in site pages keep the header and footer, so visitors can still navigate. */
export default function SiteErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <ErrorView reset={reset} />;
}
