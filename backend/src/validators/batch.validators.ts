import { z } from 'zod';

export const batchSchema = z.object({
  farm_id: z.number().int().positive(),
  shed_id: z.number().int().positive(),
  breed_id: z.number().int().positive(),
  batch_start_date: z.string().date(),
  source_type: z.enum(['PURCHASED', 'HATCHED', 'MIXED']),
  supplier_id: z.number().int().positive().optional(),
  purchase_date: z.string().date().optional(),
  number_purchased: z.number().int().positive(),
  hatch_quantity: z.number().int().min(0).default(0),
  male_count: z.number().int().min(0).default(0),
  female_count: z.number().int().min(0).default(0),
  initial_average_weight: z.number().min(0).optional(),
  purchase_rate_per_bird: z.number().min(0).optional(),
  total_purchase_cost: z.number().min(0).optional(),
  expected_sale_date: z.string().date().optional(),
  target_weight: z.number().min(0).optional(),
  status: z.enum(['PLANNED', 'ACTIVE']).default('PLANNED'),
  remarks: z.string().trim().max(1000).optional()
}).superRefine((value, context) => {
  if (value.male_count + value.female_count > value.number_purchased + value.hatch_quantity) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['male_count'], message: 'Male and female counts cannot exceed initial birds' });
  }
  if (value.expected_sale_date && value.expected_sale_date < value.batch_start_date) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['expected_sale_date'], message: 'Expected sale date cannot precede batch start date' });
  }
});
