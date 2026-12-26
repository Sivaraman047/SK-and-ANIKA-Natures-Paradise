import type { RequestHandler } from 'express';
import { z } from 'zod';
import { batchSchema } from '../validators/batch.validators.js';
import { batchService } from '../services/batch.service.js';

const idSchema = z.coerce.number().int().positive();
const meta = (request: { requestId: string }) => ({ requestId: request.requestId, timestamp: new Date().toISOString() });

export const listBatches: RequestHandler = async (request, response, next) => { try { response.json({ success: true, message: 'Batches retrieved', data: await batchService.list(), meta: meta(request) }); } catch (error) { next(error); } };
export const getBatch: RequestHandler = async (request, response, next) => { try { response.json({ success: true, message: 'Batch retrieved', data: await batchService.get(idSchema.parse(request.params.id)), meta: meta(request) }); } catch (error) { next(error); } };
export const createBatch: RequestHandler = async (request, response, next) => { try { const input = batchSchema.parse(request.body); const data = await batchService.create(input, request.user?.userId); response.status(201).json({ success: true, message: 'Batch created successfully', data, meta: meta(request) }); } catch (error) { next(error); } };
