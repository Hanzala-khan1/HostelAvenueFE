import { z } from 'zod';

import { msg } from './auth-schemas';

/** FR-101. `minDate` (yyyy-mm-dd) = today, or the date a next-month seat becomes free. */
export const seatRequestSchema = (minDate: string) =>
  z.object({
    moveInDate: z
      .string()
      .min(1, msg('required'))
      .refine((v) => v === '' || v >= minDate, msg('moveInDate')),
    message: z.string().trim().max(1000, msg('messageMax')),
  });
export type SeatRequestForm = z.infer<ReturnType<typeof seatRequestSchema>>;
