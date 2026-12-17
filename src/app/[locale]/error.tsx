'use client';

import { ErrorView } from '@/components/layout/error-view';

/** Last-resort boundary (auth pages, layout failures): renders without the site chrome. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <ErrorView reset={reset} standalone />;
}
