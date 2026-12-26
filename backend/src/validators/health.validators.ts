import { z } from 'zod';

export const vaccineSchema = z.object({
  vaccine_code: z.string().trim().min(1).max(30), vaccine_name: z.string().trim().min(1).max(150), disease: z.string().trim().max(150).optional(),
  recommended_age_days: z.number().int().min(0).optional(), dose: z.string().trim().max(100).optional(), route: z.string().trim().max(50).optional(), manufacturer: z.string().trim().max(150).optional(), storage_requirement: z.string().trim().max(250).optional(), status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE')
});

export const medicineSchema = z.object({
  medicine_code: z.string().trim().min(1).max(30), medicine_name: z.string().trim().min(1).max(150), medicine_type: z.string().trim().max(100).optional(), manufacturer: z.string().trim().max(150).optional(), unit: z.string().trim().max(20).optional(), cost_per_unit: z.number().min(0).optional(), expiry_date: z.string().date().optional(), status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE')
});

export const vaccinationSchema = z.object({
  schedule_id: z.number().int().positive().optional(), batch_id: z.number().int().positive(), vaccine_id: z.number().int().positive(), transaction_date: z.string().date(), number_of_birds: z.number().int().positive(), dose: z.string().trim().max(100).optional(), cost: z.number().min(0).optional(), remarks: z.string().trim().max(500).optional()
});

export const vaccinationScheduleSchema = z.object({
  batch_id: z.number().int().positive(), vaccine_id: z.number().int().positive(), scheduled_date: z.string().date(), number_of_birds: z.number().int().positive(), dose: z.string().trim().max(100).optional(), cost: z.number().min(0).optional(), remarks: z.string().trim().max(500).optional()
});

export const treatmentSchema = z.object({
  treatment_date: z.string().date(), batch_id: z.number().int().positive(), medicine_id: z.number().int().positive(), disease_symptom: z.string().trim().max(500).optional(), dosage: z.string().trim().max(100).optional(), duration: z.string().trim().max(100).optional(), quantity_used: z.number().positive(), cost: z.number().min(0).optional(), veterinarian: z.string().trim().max(150).optional(), remarks: z.string().trim().max(1000).optional()
});
