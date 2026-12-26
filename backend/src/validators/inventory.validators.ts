import { z } from 'zod';

export const mortalitySchema = z.object({
  mortality_date: z.string().date(), batch_id: z.number().int().positive(), shed_id: z.number().int().positive().optional(), number_dead: z.number().int().positive(),
  age_days: z.number().int().min(0).optional(), reason: z.enum(['DISEASE', 'WEAKNESS', 'ACCIDENT', 'PREDATOR', 'HEAT_STRESS', 'COLD_STRESS', 'UNKNOWN', 'OTHER']).optional(),
  suspected_disease: z.string().trim().max(150).optional(), disposal_method: z.string().trim().max(100).optional(), remarks: z.string().trim().max(1000).optional()
});

export const transferSchema = z.object({
  batch_id: z.number().int().positive(), from_shed_id: z.number().int().positive(), to_shed_id: z.number().int().positive(), quantity: z.number().int().positive(),
  movement_date: z.string().date(), reason: z.string().trim().max(500).optional()
}).refine((value) => value.from_shed_id !== value.to_shed_id, { path: ['to_shed_id'], message: 'Source and destination sheds must be different' });
