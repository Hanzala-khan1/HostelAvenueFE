'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authApi } from '@/lib/api/endpoints/auth';
import type { DeleteAccountInput, LoginInput, RegisterStudentInput } from '@/lib/api/types';

import { queryKeys } from './query-keys';

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => authApi.login(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.me }),
  });
}

export function useRegisterStudent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: RegisterStudentInput) => authApi.registerStudent(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.me }),
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      qc.setQueryData(queryKeys.me, null);
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' });
    },
  });
}

export function useDeleteAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: DeleteAccountInput) => authApi.deleteStudentAccount(input),
    onSuccess: () => qc.setQueryData(queryKeys.me, null),
  });
}
