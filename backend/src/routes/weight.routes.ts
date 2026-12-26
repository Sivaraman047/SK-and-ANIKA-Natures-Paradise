import { Router } from 'express';
import { requireAuthentication, requireRoles } from '../middleware/auth.js';
import { createWeight, listWeights, performance } from '../controllers/weight.controller.js';

export const weightRouter = Router();
weightRouter.get('/', listWeights);
weightRouter.get('/performance', performance);
weightRouter.post('/', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'FARM_OPERATOR'), createWeight);
