import { z } from 'zod';

export const activitySchema = z.object({
  activity_date: z.string().date(),
  batch_id: z.number().int().positive(),
  shed_id: z.number().int().positive().optional(),
  activity_type: z.string().trim().min(1).max(40),
  description: z.string().trim().max(1000).optional(),
  remarks: z.string().trim().max(1000).optional()
});

export type ActivityInput = z.infer<typeof activitySchema>;