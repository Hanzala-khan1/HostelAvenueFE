'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { publicEnv } from '@/config/env';
import { queryKeys } from '@/hooks/query-keys';
import { useLogout } from '@/hooks/use-auth';
import { useErrorMessage } from '@/hooks/use-error-message';
import { useMe } from '@/hooks/use-me';
import { Link } from '@/i18n/navigation';
import { authApi } from '@/lib/api/endpoints/auth';

/** FR-95: blocking dialog when the terms changed since the student accepted them. */
export function TermsGate() {
  const t = useTranslations('terms');
  const { me } = useMe();
  const qc = useQueryClient();
  const errorMessage = useErrorMessage();
  const logout = useLogout();
  const accept = useMutation({
    mutationFn: () => authApi.acceptTerms(publicEnv.termsVersion),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.me }),
  });

  const open = Boolean(me?.termsUpdateRequired && me.user.role === 'STUDENT');
  return (
    <Dialog
      open={open}
      onClose={() => undefined}
      dismissible={false}
      title={t('updateTitle')}
      description={t('updateText')}
      footer={
        <>
          <Button variant="ghost" onClick={() => logout.mutate()}>
            {t('logout')}
          </Button>
          <Button loading={accept.isPending} onClick={() => accept.mutate()}>
            {t('accept')}
          </Button>
        </>
      }
    >
      <p className="text-small text-muted">
        {t.rich('readLinks', {
          terms: (chunks) => (
            <Link href="/terms" target="_blank" className="text-primary-text underline">
              {chunks}
            </Link>
          ),
          privacy: (chunks) => (
            <Link href="/privacy" target="_blank" className="text-primary-text underline">
              {chunks}
            </Link>
          ),
        })}
      </p>
      {accept.isError && (
        <Alert tone="error" className="mt-3">
          {errorMessage(accept.error)}
        </Alert>
      )}
    </Dialog>
  );
}
