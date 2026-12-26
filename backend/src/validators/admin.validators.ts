import { z } from 'zod';

export const userCreateSchema = z.object({
  username: z.string().trim().min(1).max(80),
  password: z.string().min(8).max(100),
  display_name: z.string().trim().min(1).max(150),
  email: z.string().email().max(254).optional(),
  mobile_number: z.string().trim().max(20).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'LOCKED']).default('ACTIVE')
});

export const roleCreateSchema = z.object({
  role_code: z.string().trim().min(1).max(30).regex(/^[A-Z0-9_]+$/),
  role_name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE')
});

export const roleAssignmentSchema = z.object({ role_id: z.number().int().positive() });