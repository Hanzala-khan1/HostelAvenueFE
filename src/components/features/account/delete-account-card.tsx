'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { PasswordInput } from '@/components/features/auth/password-input';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Field, fieldAria } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';
import { useDeleteAccount } from '@/hooks/use-auth';
import { useErrorMessage } from '@/hooks/use-error-message';
import { useFieldError } from '@/hooks/use-form-helpers';
import { useRouter } from '@/i18n/navigation';
import { isApiError } from '@/lib/api/errors';
import { deleteAccountSchema, type DeleteAccountForm } from '@/lib/forms/auth-schemas';

/** FR-100: delete (hide) the account — only when not living in a hostel (API enforces it). */
export function DeleteAccountCard() {
  const t = useTranslations('account');
  const tc = useTranslations('common');
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const remove = useDeleteAccount();
  const form = useForm<DeleteAccountForm>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { password: '' },
  });
  const err = useFieldError(form.formState.errors);

  const submit = form.handleSubmit((v) =>
    remove.mutate(v, {
      onSuccess: () => {
        setOpen(false);
        toast(t('deleted'));
        router.replace('/');
      },
      onError: (error) => {
        if (isApiError(error, 'INVALID_CREDENTIALS'))
          form.setError('password', { message: errorMessage(error) });
      },
    }),
  );

  return (
    <Card className="border-danger/30">
      <CardTitle className="text-danger-fg flex items-center gap-2">
        <Trash2 aria-hidden className="size-5" />
        {t('deleteTitle')}
      </CardTitle>
      <p className="text-small text-muted">{t('deleteText')}</p>
      <Button
        variant="outline"
        className="border-danger/40 text-danger-fg hover:bg-danger-soft mt-4"
        onClick={() => setOpen(true)}
      >
        {t('deleteButton')}
      </Button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('deleteConfirmTitle')}
        description={t('deleteText')}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {tc('cancel')}
            </Button>
            <Button variant="danger" loading={remove.isPending} onClick={submit}>
              {t('deleteButton')}
            </Button>
          </>
        }
      >
        <form onSubmit={submit} noValidate className="space-y-3 pb-2">
          <Field id="delete-password" label={t('deleteConfirm')} error={err('password')}>
            <PasswordInput
              {...fieldAria('delete-password', err('password'))}
              {...form.register('password')}
              autoComplete="current-password"
            />
          </Field>
          {remove.isError && !isApiError(remove.error, 'INVALID_CREDENTIALS') && (
            <Alert tone="error">{errorMessage(remove.error)}</Alert>
          )}
        </form>
      </Dialog>
    </Card>
  );
}
