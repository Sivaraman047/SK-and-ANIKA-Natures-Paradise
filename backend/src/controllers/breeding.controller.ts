import type { RequestHandler } from 'express';
import { createBird, recordBreedingAssignment, seedInitialFoundationFlock, validatePedigree } from '../services/breeding.service.js';
import { BirdRepository } from '../repositories/bird.repository.js';
import { BreedingFamilyRepository } from '../repositories/breeding-family.repository.js';
import { EggRepository } from '../repositories/egg.repository.js';
import { IncubationRepository } from '../repositories/incubation.repository.js';
import { ChickRepository } from '../repositories/chick.repository.js';
import { CertificateRepository } from '../repositories/certificate.repository.js';
import { birdCreateSchema, birdUpdateSchema, familySchema, pedigreeSchema, breedingAssignmentSchema } from '../validators/breeding.validators.js';

function responseMeta(request: Parameters<RequestHandler>[0]) {
  return { requestId: request.requestId, timestamp: new Date().toISOString() };
}

export const getFoundationFlock: RequestHandler = (_request, response) => {
  response.json({ success: true, data: seedInitialFoundationFlock(), meta: { timestamp: new Date().toISOString() } });
};

export const createBirdRecord: RequestHandler = (request, response, next) => {
  try {
    const payload = birdCreateSchema.parse(request.body);
    const foundation = seedInitialFoundationFlock();
    const bird = createBird(payload, foundation.birds);
    response.status(201).json({ success: true, message: 'Bird created successfully', data: bird, meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

export const validateBirdPedigree: RequestHandler = (request, response, next) => {
  try {
    const payload = pedigreeSchema.parse(request.body);
    const foundation = seedInitialFoundationFlock();
    const result = validatePedigree(payload, foundation.birds);
    response.json({ success: true, data: result, meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

export const assignBreedingFamily: RequestHandler = (request, response, next) => {
  try {
    const payload = breedingAssignmentSchema.parse(request.body);
    const birds = seedInitialFoundationFlock().birds;
    const result = recordBreedingAssignment(payload, birds);
    response.json({ success: result.isValid, message: result.isValid ? 'Breeding assignment accepted.' : 'Breeding assignment rejected.', data: result, meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

const repository = new BirdRepository();
const familyRepository = new BreedingFamilyRepository();
const eggRepository = new EggRepository();
const incubationRepository = new IncubationRepository();
const chickRepository = new ChickRepository();
const certificateRepository = new CertificateRepository();

export const listBirds: RequestHandler = async (request, response, next) => {
  try {
    const rows = await repository.list();
    response.json({ success: true, data: rows, meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

export const getBird: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    const row = await repository.getById(id);
    response.json({ success: true, data: row, meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

export const updateBird: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    const payload = birdUpdateSchema.parse(request.body);
    await repository.update(id, payload as any);
    response.json({ success: true, message: 'Bird updated', meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

export const deleteBird: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    await repository.delete(id);
    response.json({ success: true, message: 'Bird deleted', meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

export const listFamilies: RequestHandler = async (request, response, next) => {
  try {
    const rows = await familyRepository.list();
    response.json({ success: true, data: rows, meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

export const getFamily: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    const row = await familyRepository.getById(id);
    response.json({ success: true, data: row, meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

export const createFamily: RequestHandler = async (request, response, next) => {
  try {
    const payload = familySchema.parse(request.body);
    const familyId = await familyRepository.create(payload as any, request.user?.userId);
    response.status(201).json({ success: true, message: 'Family created', data: { familyId }, meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

export const updateFamily: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    const payload = familySchema.parse(request.body);
    await familyRepository.update(id, payload as any);
    response.json({ success: true, message: 'Family updated', meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

export const deleteFamily: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    await familyRepository.delete(id);
    response.json({ success: true, message: 'Family deleted', meta: responseMeta(request) });
  } catch (error) {
    next(error);
  }
};

export const listEggs: RequestHandler = async (request, response, next) => {
  try {
    const rows = await eggRepository.list();
    response.json({ success: true, data: rows, meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const createEgg: RequestHandler = async (request, response, next) => {
  try {
    const payload = (await import('../validators/breeding.validators.js')).eggSchema.parse(request.body);
    const id = await eggRepository.create(payload as any, request.user?.userId);
    response.status(201).json({ success: true, message: 'Egg recorded', data: { eggId: id }, meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const listIncubations: RequestHandler = async (request, response, next) => {
  try {
    const rows = await incubationRepository.list();
    response.json({ success: true, data: rows, meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const createIncubation: RequestHandler = async (request, response, next) => {
  try {
    const payload = (await import('../validators/breeding.validators.js')).incubationSchema.parse(request.body);
    const id = await incubationRepository.create(payload as any, request.user?.userId);
    response.status(201).json({ success: true, message: 'Incubation batch created', data: { batchId: id }, meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const listChicks: RequestHandler = async (request, response, next) => {
  try {
    const rows = await chickRepository.list();
    response.json({ success: true, data: rows, meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const createChick: RequestHandler = async (request, response, next) => {
  try {
    const payload = (await import('../validators/breeding.validators.js')).chickSchema.parse(request.body);
    const id = await chickRepository.create(payload as any, request.user?.userId);
    response.status(201).json({ success: true, message: 'Chick created', data: { chickId: id }, meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const listCertificates: RequestHandler = async (request, response, next) => {
  try {
    const rows = await certificateRepository.list();
    response.json({ success: true, data: rows, meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const createCertificate: RequestHandler = async (request, response, next) => {
  try {
    const payload = (await import('../validators/breeding.validators.js')).certificateSchema.parse(request.body);
    const id = await certificateRepository.create(payload as any, request.user?.userId);
    response.status(201).json({ success: true, message: 'Certificate issued', data: { certificateId: id }, meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const updateEgg: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    const payload = (await import('../validators/breeding.validators.js')).eggSchema.parse(request.body);
    await eggRepository.update(id, payload as any);
    response.json({ success: true, message: 'Egg updated', meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const deleteEgg: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    await eggRepository.delete(id);
    response.json({ success: true, message: 'Egg deleted', meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const updateIncubation: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    const payload = (await import('../validators/breeding.validators.js')).incubationSchema.parse(request.body);
    await incubationRepository.update(id, payload as any);
    response.json({ success: true, message: 'Incubation updated', meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const deleteIncubation: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    await incubationRepository.delete(id);
    response.json({ success: true, message: 'Incubation deleted', meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const updateChick: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    const payload = (await import('../validators/breeding.validators.js')).chickSchema.parse(request.body);
    await chickRepository.update(id, payload as any);
    response.json({ success: true, message: 'Chick updated', meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const deleteChick: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    await chickRepository.delete(id);
    response.json({ success: true, message: 'Chick deleted', meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const updateCertificate: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    const payload = (await import('../validators/breeding.validators.js')).certificateSchema.parse(request.body);
    await certificateRepository.update(id, payload as any);
    response.json({ success: true, message: 'Certificate updated', meta: responseMeta(request) });
  } catch (error) { next(error); }
};

export const deleteCertificate: RequestHandler = async (request, response, next) => {
  try {
    const id = String(request.params.id);
    await certificateRepository.delete(id);
    response.json({ success: true, message: 'Certificate deleted', meta: responseMeta(request) });
  } catch (error) { next(error); }
};
