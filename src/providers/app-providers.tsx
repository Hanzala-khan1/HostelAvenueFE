'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

import { ToastProvider } from '@/components/ui/toast';
import { TermsGate } from '@/components/features/auth/terms-gate';

/** Client-side providers. One QueryClient per browser tab (never shared on the server). */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: 1 },
          mutations: { retry: false },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>
        {children}
        <TermsGate />
      </ToastProvider>
    </QueryClientProvider>
  );
}
