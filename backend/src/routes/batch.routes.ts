import { Router } from 'express';
import { requireAuthentication, requireRoles } from '../middleware/auth.js';
import { createBatch, getBatch, listBatches } from '../controllers/batch.controller.js';

export const batchRouter = Router();
batchRouter.get('/', listBatches);
batchRouter.get('/:id', getBatch);
batchRouter.post('/', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER'), createBatch);
