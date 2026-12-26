import type { RequestHandler } from 'express';
import { z } from 'zod';
import { MasterService } from '../services/master.service.js';

const idSchema = z.coerce.number().int().positive();

function responseMeta(request: Parameters<RequestHandler>[0]) {
  return { requestId: request.requestId, timestamp: new Date().toISOString() };
}

export function createMasterController(service: MasterService, schema: z.AnyZodObject): Record<string, RequestHandler> {
  return {
    list: async (request, response, next) => { try { response.json({ success: true, message: 'Records retrieved', data: await service.list(), meta: responseMeta(request) }); } catch (error) { next(error); } },
    get: async (request, response, next) => { try { response.json({ success: true, message: 'Record retrieved', data: await service.get(idSchema.parse(request.params.id)), meta: responseMeta(request) }); } catch (error) { next(error); } },
    create: async (request, response, next) => { try { const values = schema.parse(request.body) as Record<string, unknown>; values.created_by = Number(request.user?.userId ?? 0) || undefined; const id = await service.create(values); response.status(201).json({ success: true, message: 'Record created successfully', data: { id }, meta: responseMeta(request) }); } catch (error) { next(error); } },
    update: async (request, response, next) => { try { const values = schema.partial().parse(request.body) as Record<string, unknown>; values.updated_by = Number(request.user?.userId ?? 0) || undefined; await service.update(idSchema.parse(request.params.id), values); response.json({ success: true, message: 'Record updated successfully', data: null, meta: responseMeta(request) }); } catch (error) { next(error); } },
    remove: async (request, response, next) => { try { await service.remove(idSchema.parse(request.params.id)); response.json({ success: true, message: 'Record deactivated successfully', data: null, meta: responseMeta(request) }); } catch (error) { next(error); } }
  };
}
