import { api } from '../browser';
import type {
  ChangePasswordInput,
  DeleteAccountInput,
  ForgotPasswordInput,
  LoginInput,
  MeResponse,
  RegisterStudentInput,
  ResetPasswordInput,
  SessionResponse,
} from '../types';

// Auth & account endpoints (APPLICATION_FLOWS FR-1, FR-4, FR-100) — browser only.

export const authApi = {
  login: (input: LoginInput) =>
    api.post<SessionResponse>('/auth/login', input, { skipRefresh: true }),
  registerStudent: (input: RegisterStudentInput) =>
    api.post<SessionResponse>('/auth/student/register', input, { skipRefresh: true }),
  logout: () => api.post<void>('/auth/logout', undefined, { skipRefresh: true }),
  forgotPassword: (input: ForgotPasswordInput) =>
    api.post<void>('/auth/password/forgot', input, { skipRefresh: true }),
  resetPassword: (input: ResetPasswordInput) =>
    api.post<void>('/auth/password/reset', input, { skipRefresh: true }),
  changePassword: (input: ChangePasswordInput) => api.post<void>('/auth/password/change', input),

  me: () => api.get<MeResponse>('/me'),
  acceptTerms: (termsVersion: string) => api.post<void>('/me/accept-terms', { termsVersion }),
  deleteStudentAccount: (input: DeleteAccountInput) => api.delete<void>('/student/account', input),
};
