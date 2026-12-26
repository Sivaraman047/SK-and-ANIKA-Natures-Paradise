import { describe, it, expect } from 'vitest';
import { birdCreateSchema, birdUpdateSchema, familySchema, pedigreeSchema } from '../src/validators/breeding.validators.js';

describe('Breeding validators', () => {
  it('accepts a minimal bird create payload', () => {
    const payload = { sex: 'FEMALE', hatchDate: '2026-07-01' };
    const parsed = birdCreateSchema.parse(payload);
    expect(parsed.sex).toBe('FEMALE');
  });

  it('rejects invalid bird date', () => {
    const payload = { sex: 'MALE', hatchDate: 'not-a-date' } as any;
    expect(() => birdCreateSchema.parse(payload)).toThrow();
  });

  it('accepts a minimal family payload', () => {
    const payload = { familyName: 'Test Family', femaleIds: ['F01', 'F02'], maleId: 'M01' };
    const parsed = familySchema.parse(payload);
    expect(parsed.familyName).toBe('Test Family');
  });

  it('rejects pedigree with missing birdId', () => {
    const payload = { fatherId: 'M01', sex: 'MALE', hatchDate: '2026-07-01', generation: 'F1' } as any;
    expect(() => pedigreeSchema.parse(payload)).toThrow();
  });
});
