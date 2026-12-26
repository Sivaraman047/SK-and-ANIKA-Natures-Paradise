import { describe, expect, it } from 'vitest';
import {
  createBird,
  recordBreedingAssignment,
  seedInitialFoundationFlock,
  validatePedigree
} from '../src/services/breeding.service.js';

describe('breeding traceability service', () => {
  it('seeds the foundation flock with the required 48 birds and Peruvedai status', () => {
    const flock = seedInitialFoundationFlock();

    expect(flock.total).toBe(48);
    expect(flock.males).toBe(12);
    expect(flock.females).toBe(36);
    expect(flock.source).toBe('AMS Peruvedai Farm');
    expect(flock.breedStatus).toBe('FOUNDATION_CANDIDATE');
    expect(flock.parentage).toBe('NOT_DOCUMENTED');
    expect(flock.birds[0].birdId).toBe('M01');
    expect(flock.birds[47].birdId).toBe('F36');
  });

  it('rejects invalid parent relationships', () => {
    const validation = validatePedigree({
      birdId: 'F01',
      fatherId: 'F01',
      motherId: null,
      sex: 'FEMALE',
      hatchDate: '2026-08-01',
      generation: 'F1',
      familyId: 'A'
    }, [
      { birdId: 'F01', sex: 'FEMALE', hatchDate: '2026-08-01' }
    ]);

    expect(validation.isValid).toBe(false);
    expect(validation.errors[0]).toContain('cannot be its own parent');
  });

  it('rejects assigning a dead bird to a breeding family', () => {
    const flock = seedInitialFoundationFlock();
    const bird = createBird({
      birdId: 'F99',
      sex: 'FEMALE',
      hatchDate: '2026-07-01',
      source: 'AMS Peruvedai Farm',
      sourceFarm: 'AMS Peruvedai Farm',
      breed: 'Peruvedai',
      breedStatus: 'FOUNDATION_CANDIDATE',
      family: 'A',
      currentStatus: 'DEAD'
    }, flock.birds);

    const birdsWithDeadCandidate = [...flock.birds, bird];
    const result = recordBreedingAssignment({ familyId: 'A', maleId: 'M01', femaleIds: [bird.birdId] }, birdsWithDeadCandidate);

    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toContain('dead');
  });
});
