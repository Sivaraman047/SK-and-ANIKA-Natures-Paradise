import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  updateBird,
  deleteBird,
  updateFamily,
  deleteFamily,
  updateEgg,
  deleteEgg,
  updateIncubation,
  deleteIncubation,
  updateChick,
  deleteChick,
  updateCertificate,
  deleteCertificate
} from '../src/controllers/breeding.controller.js';

function makeReq(params: any = {}, body: any = {}, user: any = {}) {
  return { params, body, user } as any;
}

function makeRes() {
  const res: any = {};
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
}

describe('Breeding controller update/delete handlers', () => {
  beforeEach(async () => {
    // Mock repository update/delete methods
    const BirdRepository = (await import('../src/repositories/bird.repository.js')).BirdRepository;
    const FamilyRepository = (await import('../src/repositories/breeding-family.repository.js')).BreedingFamilyRepository;
    const EggRepository = (await import('../src/repositories/egg.repository.js')).EggRepository;
    const IncRepo = (await import('../src/repositories/incubation.repository.js')).IncubationRepository;
    const ChickRepo = (await import('../src/repositories/chick.repository.js')).ChickRepository;
    const CertRepo = (await import('../src/repositories/certificate.repository.js')).CertificateRepository;

    BirdRepository.prototype.update = vi.fn(async () => true);
    BirdRepository.prototype.delete = vi.fn(async () => true);
    FamilyRepository.prototype.update = vi.fn(async () => true);
    FamilyRepository.prototype.delete = vi.fn(async () => true);
    EggRepository.prototype.update = vi.fn(async () => true);
    EggRepository.prototype.delete = vi.fn(async () => true);
    IncRepo.prototype.update = vi.fn(async () => true);
    IncRepo.prototype.delete = vi.fn(async () => true);
    ChickRepo.prototype.update = vi.fn(async () => true);
    ChickRepo.prototype.delete = vi.fn(async () => true);
    CertRepo.prototype.update = vi.fn(async () => true);
    CertRepo.prototype.delete = vi.fn(async () => true);
  });

  it('updateBird responds success', async () => {
    const req = makeReq({ id: 'B1' }, { tag: 'T1' });
    const res = makeRes();
    const next = vi.fn();
    await updateBird(req, res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  it('deleteBird responds success', async () => {
    const req = makeReq({ id: 'B1' });
    const res = makeRes();
    const next = vi.fn();
    await deleteBird(req, res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  it('updateFamily/deleteFamily respond success', async () => {
    const reqU = makeReq({ id: 'F1' }, { familyName: 'X' });
    const res = makeRes();
    const next = vi.fn();
    await updateFamily(reqU, res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));

    const reqD = makeReq({ id: 'F1' });
    await deleteFamily(reqD, res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  it('update/delete egg, incubation, chick, certificate', async () => {
    const res = makeRes();
    const next = vi.fn();

    await updateEgg(makeReq({ id: 'E1' }, { layingBirdId: 'B1', dateLaid: '2026-07-01' }), res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));

    await deleteEgg(makeReq({ id: 'E1' }), res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));

    await updateIncubation(makeReq({ id: 'I1' }, { eggs: ['E1'], startDate: '2026-07-01', expectedHatchDate: '2026-07-21' }), res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));

    await deleteIncubation(makeReq({ id: 'I1' }), res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));

    await updateChick(makeReq({ id: 'C1' }, { sourceEggId: 'E1', hatchDate: '2026-07-21' }), res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));

    await deleteChick(makeReq({ id: 'C1' }), res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));

    await updateCertificate(makeReq({ id: 'CERT1' }, { subjectId: 'C1', type: 'PEDIGREE', issuedDate: '2026-07-22' }), res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));

    await deleteCertificate(makeReq({ id: 'CERT1' }), res, next);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });
});
