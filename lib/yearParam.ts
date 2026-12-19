import { z } from 'zod';

export const yearParam = z
  .string()
  .regex(/^\d{4}$/)
  .transform(Number);
