import { Router } from 'express';
import { requireAuthentication, requireRoles } from '../middleware/auth.js';
import { listMortality, recordMortality, transferBirds } from '../controllers/inventory.controller.js';

export const inventoryRouter = Router();
inventoryRouter.get('/mortality-records', listMortality);
inventoryRouter.post('/mortality', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'FARM_OPERATOR'), recordMortality);
inventoryRouter.post('/transfers', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'FARM_OPERATOR'), transferBirds);
