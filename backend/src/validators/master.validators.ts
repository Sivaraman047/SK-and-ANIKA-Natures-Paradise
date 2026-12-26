import { z } from 'zod';

const optionalText = z.string().trim().max(500).optional();
const status = z.enum(['ACTIVE', 'INACTIVE']).optional();

export const farmSchema = z.object({
  farm_code: z.string().trim().min(1).max(30), farm_name: z.string().trim().min(1).max(150), owner_name: optionalText,
  address: optionalText, village: optionalText, taluk: optionalText, district: optionalText, state: optionalText,
  pin_code: z.string().trim().max(10).optional(), mobile_number: z.string().trim().max(20).optional(), email: z.string().email().max(254).optional(),
  capacity: z.number().int().min(0).optional(), number_of_sheds: z.number().int().min(0).optional(), farm_start_date: z.string().date().optional(),
  default_language: z.enum(['en', 'ta']).optional(), status
});

export const shedSchema = z.object({
  farm_id: z.number().int().positive(), shed_code: z.string().trim().min(1).max(30), shed_name: z.string().trim().min(1).max(150),
  location: optionalText, capacity: z.number().int().min(0), shed_type: optionalText, area: z.number().min(0).optional(), length: z.number().min(0).optional(), width: z.number().min(0).optional(),
  ventilation_type: optionalText, water_source: optionalText, status
});

export const breedSchema = z.object({
  breed_code: z.string().trim().min(1).max(30), breed_name: z.string().trim().min(1).max(100), tamil_name: z.string().trim().max(100).optional(), description: z.string().trim().max(1000).optional(),
  average_mature_weight: z.number().min(0).optional(), expected_growth_days: z.number().int().min(0).optional(), egg_laying_age_days: z.number().int().min(0).optional(), expected_egg_production: z.number().min(0).optional(), status
});
