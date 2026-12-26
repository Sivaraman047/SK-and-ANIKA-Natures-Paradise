import { z } from 'zod';

export const feedSchema = z.object({
  feed_code: z.string().trim().min(1).max(30), feed_name: z.string().trim().min(1).max(150), feed_type: z.string().trim().min(1).max(50), supplier_id: z.number().int().positive().optional(),
  unit: z.string().trim().min(1).max(20), opening_stock: z.number().min(0).default(0), minimum_stock: z.number().min(0).default(0), cost_per_unit: z.number().min(0).default(0),
  is_organic: z.enum(['Y', 'N']).default('N'), status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE')
});

export const feedPurchaseSchema = z.object({
  feed_id: z.number().int().positive(), supplier_id: z.number().int().positive().optional(), purchase_date: z.string().date(), quantity: z.number().positive(), unit: z.string().trim().min(1).max(20), rate: z.number().min(0).optional(), total_amount: z.number().min(0).optional(), payment_status: z.enum(['PAID', 'PARTIAL', 'PENDING']).default('PENDING')
});

export const feedConsumptionSchema = z.object({
  consumption_date: z.string().date(), batch_id: z.number().int().positive(), shed_id: z.number().int().positive().optional(), feed_id: z.number().int().positive(), quantity: z.number().positive(), unit: z.string().trim().min(1).max(20), cost: z.number().min(0).optional(), number_of_birds: z.number().int().positive(), remarks: z.string().trim().max(500).optional()
});
