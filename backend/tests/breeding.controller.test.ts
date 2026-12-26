import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createFamily, createEgg, createChick, createIncubation } from '../src/controllers/breeding.controller.js';
import { BreedingFamilyRepository } from '../src/repositories/breeding-family.repository.js';

function makeRes() {
  const res: any = {};
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
}

describe('Breeding controllers', () => {
  beforeEach(async () => {
    // mock repository methods
    BreedingFamilyRepository.prototype.create = vi.fn(async () => 'FAM-TEST');
    // mock egg/incubation/chick repositories
    const EggRepository = (await import('../src/repositories/egg.repository.js')).EggRepository;
    const IncubationRepository = (await import('../src/repositories/incubation.repository.js')).IncubationRepository;
    const ChickRepository = (await import('../src/repositories/chick.repository.js')).ChickRepository;
    EggRepository.prototype.create = vi.fn(async () => 'EGG-1');
    IncubationRepository.prototype.create = vi.fn(async () => 'BATCH-1');
    ChickRepository.prototype.create = vi.fn(async () => 'CHICK-1');
  });

  it('createFamily responds 201 when payload is valid', async () => {
    const req: any = { body: { familyName: 'X', femaleIds: ['F1'], maleId: 'M1' }, user: { userId: 1 } };
    const res = makeRes();
    const next = vi.fn();
    await createFamily(req, res, next);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalled();
  });

  it('createEgg validates payload', async () => {
    const req: any = { body: { layingBirdId: 'F1', dateLaid: '2026-07-01' }, user: { userId: 1 } };
    const res = makeRes();
    const next = vi.fn();
    await createEgg(req, res, next);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('createIncubation validates payload', async () => {
    const req: any = { body: { eggs: ['E1','E2'], startDate: '2026-07-01', expectedHatchDate: '2026-07-21' }, user: { userId: 1 } };
    const res = makeRes();
    const next = vi.fn();
    await createIncubation(req, res, next);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  it('createChick validates payload', async () => {
    const req: any = { body: { hatchDate: '2026-07-21', sourceEggId: 'E1' }, user: { userId: 1 } };
    const res = makeRes();
    const next = vi.fn();
    await createChick(req, res, next);
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
