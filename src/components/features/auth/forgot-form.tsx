'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { MailCheck, MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, fieldAria } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useErrorMessage } from '@/hooks/use-error-message';
import { useFieldError } from '@/hooks/use-form-helpers';
import { authApi } from '@/lib/api/endpoints/auth';
import { forgotSchema, type ForgotForm } from '@/lib/forms/auth-schemas';
import { supportWhatsappUrl } from '@/lib/utils/links';

/** FR-4: email link if the account has an email; otherwise WhatsApp support. */
export function ForgotFormView() {
  const t = useTranslations('auth');
  const errorMessage = useErrorMessage();
  const forgot = useMutation({ mutationFn: authApi.forgotPassword });
  const form = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { identifier: '' },
  });
  const err = useFieldError(form.formState.errors);
  const support = supportWhatsappUrl(t('supportResetMessage'));

  if (forgot.isSuccess) {
    return (
      <div className="space-y-4">
        <Alert tone="success">
          <span className="inline-flex items-center gap-2 font-medium">
            <MailCheck aria-hidden className="size-4" />
            {t('forgotSentTitle')}
          </span>
          <span className="mt-1 block">{t('forgotDone')}</span>
        </Alert>
        {support && (
          <Button asChild variant="outline" className="w-full">
            <a href={support} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden className="size-4 text-[#25D366]" />
              {t('supportWhatsapp')}
            </a>
          </Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit((v) => forgot.mutate(v))} noValidate className="space-y-4">
      <Field id="identifier" label={t('identifierOrEmail')} error={err('identifier')}>
        <Input
          {...fieldAria('identifier', err('identifier'))}
          {...form.register('identifier')}
          autoComplete="username"

          autoFocus
        />
      </Field>
      {forgot.isError && <Alert tone="error">{errorMessage(forgot.error)}</Alert>}
      <Button type="submit" size="lg" className="w-full" loading={forgot.isPending}>
        {t('forgotButton')}
      </Button>
      {support && (
        <p className="text-small text-muted text-center">
          {t('noEmail')}{' '}
          <a
            href={support}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-text font-medium hover:underline"
          >
            {t('supportWhatsapp')}
          </a>
        </p>
      )}
    </form>
  );
}
