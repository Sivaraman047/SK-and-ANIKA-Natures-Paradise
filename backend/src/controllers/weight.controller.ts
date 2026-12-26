import type { RequestHandler } from 'express';
import { WeightRepository } from '../repositories/weight.repository.js';
import { weightSchema } from '../validators/weight.validators.js';

const repository = new WeightRepository();
const meta = (request: { requestId: string }) => ({ requestId: request.requestId, timestamp: new Date().toISOString() });
export const listWeights: RequestHandler = async (request, response, next) => { try { const batchId = request.query.batchId ? Number(request.query.batchId) : undefined; response.json({ success: true, message: 'Weight records retrieved', data: await repository.list(batchId), meta: meta(request) }); } catch (error) { next(error); } };
export const createWeight: RequestHandler = async (request, response, next) => { try { const id = await repository.create(weightSchema.parse(request.body), request.user?.userId); response.status(201).json({ success: true, message: 'Weight record created successfully', data: { weightId: id }, meta: meta(request) }); } catch (error) { next(error); } };
export const performance: RequestHandler = async (request, response, next) => { try { response.json({ success: true, message: 'Batch performance retrieved', data: await repository.performance(), meta: meta(request) }); } catch (error) { next(error); } };
