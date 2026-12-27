'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { finderApi } from '@/lib/api/endpoints/finder';
import { studentApi } from '@/lib/api/endpoints/student';
import type { MeResponse, UpdateStudentProfileInput } from '@/lib/api/types';

import { queryKeys } from './query-keys';

/** Universities grouped by city for the profile form. Loaded only when the form opens. */
export function useUniversityGroups() {
  return useQuery({
    queryKey: queryKeys.universities,
    queryFn: async () => {
      const { data: cities } = await finderApi.cities();
      const groups = await Promise.all(
        cities.map(async (city) => ({
          city,
          universities: (await finderApi.universities(city.id)).data,
        })),
      );
      return groups.filter((g) => g.universities.length > 0);
    },
    staleTime: 3_600_000,
  });
}

/** FR-100 profile edit. The API returns the saved profile, which is part of `/me`. */
export function useUpdateStudentProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateStudentProfileInput) => studentApi.updateProfile(input),
    onSuccess: (studentProfile) => {
      qc.setQueryData<MeResponse | null>(queryKeys.me, (me) => me && { ...me, studentProfile });
      return qc.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}
