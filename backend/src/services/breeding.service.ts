export type BirdSex = 'MALE' | 'FEMALE';
export type BirdStatus =
  | 'ACTIVE'
  | 'BREEDER_CANDIDATE'
  | 'BREEDER'
  | 'RESERVE_BREEDER'
  | 'OBSERVATION'
  | 'REJECTED'
  | 'SOLD'
  | 'DEAD'
  | 'CULLED';

export type BreedStatus =
  | 'SOURCE_CLAIMED'
  | 'FOUNDATION_CANDIDATE'
  | 'FARM_BRED'
  | 'PEDIGREE_DOCUMENTED'
  | 'GENETICALLY_VERIFIED'
  | 'UNKNOWN';

export interface BirdRecord {
  birdId: string;
  farmId?: string;
  source?: string;
  sourceFarm?: string;
  breed: string;
  breedStatus: BreedStatus;
  sex: BirdSex;
  hatchDate: string;
  age?: number;
  generation: string;
  family?: string;
  fatherId?: string | null;
  motherId?: string | null;
  currentPen?: string;
  currentStatus: BirdStatus;
  currentWeight?: number;
  previousWeight?: number;
  healthStatus?: string;
  breedingStatus?: string;
  selectionScore?: number;
  breederGrade?: string;
  purchaseDate?: string;
  purchaseCost?: number;
  photo?: string;
  remarks?: string;
  activeFlag?: boolean;
}

export interface BreedingAssignment {
  familyId: string;
  maleId: string;
  femaleIds: string[];
  generation?: string;
  comments?: string;
}

export interface PedigreeValidationInput {
  birdId: string;
  fatherId?: string | null;
  motherId?: string | null;
  sex: BirdSex;
  hatchDate: string;
  generation: string;
  familyId?: string;
}

const FOUNDATION_WARNING = 'Parentage documentation is unavailable. These birds should be treated as foundation candidates rather than genetically verified pure Peruvedai.';

export function seedInitialFoundationFlock() {
  const maleBirds = Array.from({ length: 12 }, (_, index) => `M${String(index + 1).padStart(2, '0')}`);
  const femaleBirds = Array.from({ length: 36 }, (_, index) => `F${String(index + 1).padStart(2, '0')}`);
  const birds = [
    ...maleBirds.map((birdId) => ({
      birdId,
      farmId: 'AMS-FARM-001',
      source: 'AMS PERUVEDAI FARM',
      sourceFarm: 'AMS Peruvedai Farm',
      breed: 'Peruvedai',
      breedStatus: 'FOUNDATION_CANDIDATE' as const,
      sex: 'MALE' as const,
      hatchDate: '2026-06-14',
      age: 60,
      generation: 'F1',
      family: undefined,
      fatherId: null,
      motherId: null,
      currentPen: 'PEN-FOUNDATION',
      currentStatus: 'ACTIVE' as const,
      currentWeight: 1.2,
      previousWeight: 1.0,
      healthStatus: 'HEALTHY',
      breedingStatus: 'CANDIDATE',
      selectionScore: 0,
      breederGrade: 'NOT_ASSESSED',
      remarks: 'Foundation flock candidate. Parentage not documented.',
      activeFlag: true
    })),
    ...femaleBirds.map((birdId) => ({
      birdId,
      farmId: 'AMS-FARM-001',
      source: 'AMS PERUVEDAI FARM',
      sourceFarm: 'AMS Peruvedai Farm',
      breed: 'Peruvedai',
      breedStatus: 'FOUNDATION_CANDIDATE' as const,
      sex: 'FEMALE' as const,
      hatchDate: '2026-06-14',
      age: 60,
      generation: 'F1',
      family: undefined,
      fatherId: null,
      motherId: null,
      currentPen: 'PEN-FOUNDATION',
      currentStatus: 'ACTIVE' as const,
      currentWeight: 1.1,
      previousWeight: 0.9,
      healthStatus: 'HEALTHY',
      breedingStatus: 'CANDIDATE',
      selectionScore: 0,
      breederGrade: 'NOT_ASSESSED',
      remarks: 'Foundation flock candidate. Parentage not documented.',
      activeFlag: true
    }))
  ];

  return {
    farmName: 'AMS Peruvedai Breeding Farm',
    source: 'AMS Peruvedai Farm',
    total: birds.length,
    males: maleBirds.length,
    females: femaleBirds.length,
    breedStatus: 'FOUNDATION_CANDIDATE' as const,
    parentage: 'NOT_DOCUMENTED',
    age: 60,
    purpose: 'Breeding Foundation',
    warning: FOUNDATION_WARNING,
    birds
  };
}

export function createBird(input: Partial<BirdRecord>, birds: BirdRecord[] = []): BirdRecord {
  const requestedId = input.birdId ?? `B${birds.length + 1}`;
  if (birds.some((bird) => bird.birdId === requestedId)) {
    throw new Error(`Bird ${requestedId} already exists.`);
  }

  const bird: BirdRecord = {
    birdId: requestedId,
    farmId: input.farmId ?? 'AMS-FARM-001',
    source: input.source ?? 'AMS PERUVEDAI FARM',
    sourceFarm: input.sourceFarm ?? 'AMS Peruvedai Farm',
    breed: input.breed ?? 'Peruvedai',
    breedStatus: input.breedStatus ?? 'FOUNDATION_CANDIDATE',
    sex: input.sex ?? 'FEMALE',
    hatchDate: input.hatchDate ?? new Date().toISOString().slice(0, 10),
    age: input.age ?? 0,
    generation: input.generation ?? 'F1',
    family: input.family,
    fatherId: input.fatherId ?? null,
    motherId: input.motherId ?? null,
    currentPen: input.currentPen ?? 'PEN-FOUNDATION',
    currentStatus: input.currentStatus ?? 'ACTIVE',
    currentWeight: input.currentWeight ?? 0,
    previousWeight: input.previousWeight ?? 0,
    healthStatus: input.healthStatus ?? 'HEALTHY',
    breedingStatus: input.breedingStatus ?? 'CANDIDATE',
    selectionScore: input.selectionScore ?? 0,
    breederGrade: input.breederGrade ?? 'NOT_ASSESSED',
    purchaseDate: input.purchaseDate,
    purchaseCost: input.purchaseCost,
    photo: input.photo,
    remarks: input.remarks ?? 'New bird record created.',
    activeFlag: input.activeFlag ?? true
  };

  return bird;
}

export function validatePedigree(input: PedigreeValidationInput, existingBirds: BirdRecord[] = []): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  const birdMap = new Map(existingBirds.map((bird) => [bird.birdId, bird]));

  if (!input.birdId) {
    return { isValid: false, errors: ['Bird ID is required.'] };
  }

  if (input.fatherId && input.fatherId === input.birdId) {
    errors.push('Bird cannot be its own parent.');
  }

  if (input.motherId && input.motherId === input.birdId) {
    errors.push('Bird cannot be its own parent.');
  }

  if (input.fatherId && input.fatherId === input.motherId) {
    errors.push('Father and mother cannot be the same bird.');
  }

  if (input.sex === 'FEMALE' && input.fatherId) {
    const fatherBird = birdMap.get(input.fatherId);
    if (fatherBird && fatherBird.sex !== 'MALE') {
      errors.push('Female cannot be assigned as father.');
    }
  }

  if (input.sex === 'MALE' && input.motherId) {
    const motherBird = birdMap.get(input.motherId);
    if (motherBird && motherBird.sex !== 'FEMALE') {
      errors.push('Male cannot be assigned as mother.');
    }
  }

  if (input.fatherId && !birdMap.has(input.fatherId)) {
    errors.push('Documented father does not exist in the flock.');
  }

  if (input.motherId && !birdMap.has(input.motherId)) {
    errors.push('Documented mother does not exist in the flock.');
  }

  if (input.fatherId) {
    const fatherBird = birdMap.get(input.fatherId);
    if (fatherBird && fatherBird.hatchDate && new Date(fatherBird.hatchDate).getTime() >= new Date(input.hatchDate).getTime()) {
      errors.push('Parent born after offspring is not allowed.');
    }
  }

  if (input.motherId) {
    const motherBird = birdMap.get(input.motherId);
    if (motherBird && motherBird.hatchDate && new Date(motherBird.hatchDate).getTime() >= new Date(input.hatchDate).getTime()) {
      errors.push('Parent born after offspring is not allowed.');
    }
  }

  if (input.fatherId && input.motherId) {
    const fatherBird = birdMap.get(input.fatherId);
    const motherBird = birdMap.get(input.motherId);
    const sharedParent = fatherBird && motherBird && (fatherBird.motherId === motherBird.birdId || motherBird.fatherId === fatherBird.birdId || fatherBird.fatherId === motherBird.birdId || motherBird.motherId === fatherBird.birdId);
    if (sharedParent) {
      errors.push('Potential close inbreeding detected. Review breeding assignment before continuing.');
    }
  }

  return { isValid: errors.length === 0, errors };
}

export function recordBreedingAssignment(assignment: BreedingAssignment, birds: BirdRecord[] = []) {
  const errors: string[] = [];
  const birdMap = new Map(birds.map((bird) => [bird.birdId, bird]));

  if (!assignment.familyId) errors.push('Family ID is required.');

  const male = assignment.maleId ? birdMap.get(assignment.maleId) : undefined;
  if (!male) {
    errors.push(`Male bird ${assignment.maleId ?? 'unknown'} was not found.`);
  } else if (male.sex !== 'MALE') {
    errors.push('Breeding male must be a male bird.');
  } else if (['DEAD', 'SOLD', 'REJECTED'].includes(male.currentStatus)) {
    errors.push('Breeding male cannot be dead, sold, or rejected.');
  }

  const females: BirdRecord[] = [];
  for (const femaleId of assignment.femaleIds ?? []) {
    const female = birdMap.get(femaleId);
    if (!female) {
      errors.push(`Female bird ${femaleId} was not found.`);
      continue;
    }

    if (female.sex !== 'FEMALE') {
      errors.push(`Bird ${femaleId} cannot be assigned as female in the family.`);
    }

    if (['DEAD', 'SOLD', 'REJECTED'].includes(female.currentStatus)) {
      errors.push(`Female bird ${femaleId} is dead, sold, or rejected and cannot be bred.`);
    }

    females.push(female);
  }

  if (females.length === 0) {
    errors.push('At least one breeding female is required.');
  }

  if (male && females.length > 0) {
    const inbreedingWarnings = females.filter((female) => {
      if (female.fatherId === male.birdId || female.motherId === male.birdId || female.birdId === male.birdId) {
        return true;
      }
      if (male.fatherId && (male.fatherId === female.fatherId || male.fatherId === female.motherId)) {
        return true;
      }
      if (male.motherId && (male.motherId === female.fatherId || male.motherId === female.motherId)) {
        return true;
      }
      return false;
    });

    if (inbreedingWarnings.length > 0) {
      errors.push('Potential close inbreeding detected. Review breeding assignment before continuing.');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    familyId: assignment.familyId,
    maleId: assignment.maleId,
    femaleIds: assignment.femaleIds ?? [],
    warning: errors.length > 0 ? errors[0] : undefined
  };
}
