import { z } from 'zod';

// Client-side form schemas (TECH_STACK §13.7: form schemas live in the web repo; the API
// re-validates everything and is the authority). Messages are translation keys resolved by
// the form via `validation.*`.

export type Msg =
  | 'required'
  | 'phone'
  | 'email'
  | 'passwordMin'
  | 'nameMin'
  | 'acceptTerms'
  | 'passwordMatch'
  | 'moveInDate'
  | 'messageMax';

export const msg = (key: Msg) => ({ message: key });

/** Pakistani mobile in any common form (0300…, +92300…, 92300…). Display check only. */
const PK_MOBILE = /^(?:\+92|0092|92|0)?3\d{9}$/;
const phone = z
  .string()
  .trim()
  .min(1, msg('required'))
  .refine((v) => PK_MOBILE.test(v.replace(/[\s-]/g, '')), msg('phone'));

const newPassword = z.string().min(8, msg('passwordMin')).max(128);

export const loginSchema = z.object({
  identifier: phone,
  password: z.string().min(1, msg('required')),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, msg('nameMin')).max(120),
    phone,
    email: z.union([z.literal(''), z.email(msg('email'))]),
    password: newPassword,
    gender: z.enum(['MALE', 'FEMALE'], msg('required')),
    occupation: z.enum(['STUDENT', 'JOB', 'OTHER'], msg('required')),
    universityId: z.string(),
    organizationName: z.string().trim().max(150),
    organizationLocation: z.string().trim().max(150),
    occupationNote: z.string().trim().max(150),
    acceptTerms: z.boolean().refine((v) => v, msg('acceptTerms')),
  })
  .superRefine((v, ctx) => {
    if (v.occupation === 'OTHER') {
      if (v.occupationNote.length < 2)
        ctx.addIssue({ code: 'custom', path: ['occupationNote'], ...msg('required') });
      return;
    }
    if (v.organizationName.length < 2)
      ctx.addIssue({ code: 'custom', path: ['organizationName'], ...msg('required') });
    if (v.organizationLocation.length < 2)
      ctx.addIssue({ code: 'custom', path: ['organizationLocation'], ...msg('required') });
  });
export type SignupForm = z.infer<typeof signupSchema>;

export const forgotSchema = z.object({ identifier: z.string().trim().min(1, msg('required')) });
export type ForgotForm = z.infer<typeof forgotSchema>;

export const resetSchema = z
  .object({ newPassword, confirm: z.string() })
  .refine((v) => v.newPassword === v.confirm, { path: ['confirm'], ...msg('passwordMatch') });
export type ResetForm = z.infer<typeof resetSchema>;

export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1, msg('required')), newPassword, confirm: z.string() })
  .refine((v) => v.newPassword === v.confirm, { path: ['confirm'], ...msg('passwordMatch') });
export type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

export const deleteAccountSchema = z.object({ password: z.string().min(1, msg('required')) });
export type DeleteAccountForm = z.infer<typeof deleteAccountSchema>;
