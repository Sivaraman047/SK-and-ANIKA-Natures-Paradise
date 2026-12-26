import { z } from 'zod';

export const pedigreeSchema = z.object({
  birdId: z.string().trim().min(1),
  fatherId: z.string().trim().min(1).nullable().optional(),
  motherId: z.string().trim().min(1).nullable().optional(),
  sex: z.enum(['MALE', 'FEMALE']),
  hatchDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), { message: 'Invalid date' }),
  generation: z.string().trim().min(1),
  familyId: z.string().trim().min(1).optional()
});

export const birdCreateSchema = z.object({
  birdId: z.string().trim().min(1).optional(),
  sex: z.enum(['MALE', 'FEMALE']).optional(),
  hatchDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), { message: 'Invalid date' }).optional(),
  source: z.string().trim().min(1).optional(),
  sourceFarm: z.string().trim().min(1).optional(),
  breed: z.string().trim().min(1).optional(),
  breedStatus: z.enum(['SOURCE_CLAIMED', 'FOUNDATION_CANDIDATE', 'FARM_BRED', 'PEDIGREE_DOCUMENTED', 'GENETICALLY_VERIFIED', 'UNKNOWN']).optional(),
  family: z.string().trim().min(1).optional(),
  currentStatus: z.enum(['ACTIVE', 'BREEDER_CANDIDATE', 'BREEDER', 'RESERVE_BREEDER', 'OBSERVATION', 'REJECTED', 'SOLD', 'DEAD', 'CULLED']).optional(),
  fatherId: z.string().trim().min(1).nullable().optional(),
  motherId: z.string().trim().min(1).nullable().optional(),
  generation: z.string().trim().min(1).optional()
});

export const birdUpdateSchema = birdCreateSchema.partial();

export const familySchema = z.object({
  familyId: z.string().trim().min(1).optional(),
  familyName: z.string().trim().min(1).optional(),
  generation: z.string().trim().min(1).optional(),
  maleId: z.string().trim().min(1).optional(),
  femaleIds: z.array(z.string().trim().min(1)).optional(),
  startDate: z.string().refine((v) => !v || !Number.isNaN(Date.parse(v)), { message: 'Invalid date' }).optional(),
  endDate: z.string().refine((v) => !v || !Number.isNaN(Date.parse(v)), { message: 'Invalid date' }).optional(),
  pen: z.string().optional(),
  status: z.string().optional(),
  notes: z.string().max(2000).optional()
});

export const breedingAssignmentSchema = z.object({
  familyId: z.string().trim().min(1),
  maleId: z.string().trim().min(1),
  femaleIds: z.array(z.string().trim().min(1)).min(1),
  generation: z.string().trim().min(1).optional(),
  comments: z.string().trim().max(500).optional()
});

export const eggSchema = z.object({
  eggId: z.string().trim().min(1).optional(),
  layingBirdId: z.string().trim().min(1),
  dateLaid: z.string().refine((v) => !Number.isNaN(Date.parse(v)), { message: 'Invalid date' }),
  incubated: z.boolean().optional(),
  notes: z.string().max(1000).optional()
});

export const incubationSchema = z.object({
  batchId: z.string().trim().min(1).optional(),
  eggs: z.array(z.string().trim().min(1)).min(1),
  startDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), { message: 'Invalid date' }),
  expectedHatchDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), { message: 'Invalid date' }),
  incubatorId: z.string().optional(),
  notes: z.string().max(2000).optional()
});

export const chickSchema = z.object({
  chickId: z.string().trim().min(1).optional(),
  sourceEggId: z.string().trim().min(1).optional(),
  hatchDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), { message: 'Invalid date' }),
  sex: z.enum(['MALE', 'FEMALE']).optional(),
  notes: z.string().max(1000).optional()
});

export const certificateSchema = z.object({
  certificateId: z.string().trim().min(1).optional(),
  subjectId: z.string().trim().min(1),
  issuedDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), { message: 'Invalid date' }),
  type: z.string().trim().min(1),
  issuer: z.string().optional(),
  notes: z.string().max(2000).optional()
});
