import { z } from 'zod';

export const weightSchema = z.object({
  weight_date: z.string().date(), batch_id: z.number().int().positive(), number_of_birds: z.number().int().positive(), total_sample_weight: z.number().positive(),
  minimum_weight: z.number().min(0).optional(), maximum_weight: z.number().min(0).optional(), target_weight: z.number().min(0).optional(), remarks: z.string().trim().max(1000).optional()
}).superRefine((value, context) => {
  const average = value.total_sample_weight / value.number_of_birds;
  if (value.minimum_weight !== undefined && value.minimum_weight > average) context.addIssue({ code: z.ZodIssueCode.custom, path: ['minimum_weight'], message: 'Minimum weight cannot exceed average weight' });
  if (value.maximum_weight !== undefined && value.maximum_weight < average) context.addIssue({ code: z.ZodIssueCode.custom, path: ['maximum_weight'], message: 'Maximum weight cannot be below average weight' });
});
