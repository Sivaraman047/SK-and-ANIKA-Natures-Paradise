import type { RequestHandler } from 'express';
import { mortalitySchema, transferSchema } from '../validators/inventory.validators.js';
import { InventoryRepository } from '../repositories/inventory.repository.js';

const repository = new InventoryRepository();
const meta = (request: { requestId: string }) => ({ requestId: request.requestId, timestamp: new Date().toISOString() });

export const listMortality: RequestHandler = async (request, response, next) => {
  try { response.json({ success: true, message: 'Mortality records retrieved', data: await repository.listMortality(), meta: meta(request) }); }
  catch (error) { next(error); }
};

export const recordMortality: RequestHandler = async (request, response, next) => {
  try { const id = await repository.recordMortality(mortalitySchema.parse(request.body), request.user?.userId); response.status(201).json({ success: true, message: 'Mortality recorded successfully', data: { mortalityId: id }, meta: meta(request) }); }
  catch (error) { next(error); }
};

export const transferBirds: RequestHandler = async (request, response, next) => {
  try { const id = await repository.transfer(transferSchema.parse(request.body), request.user?.userId); response.status(201).json({ success: true, message: 'Birds transferred successfully', data: { movementId: id }, meta: meta(request) }); }
  catch (error) { next(error); }
};
