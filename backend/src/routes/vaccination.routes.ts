import { Router } from 'express';
import { requireAuthentication, requireRoles } from '../middleware/auth.js';
import { createSchedule, listSchedules, listTreatments, recordTreatment, recordVaccination } from '../controllers/vaccination.controller.js';

export const healthModuleRouter = Router();
healthModuleRouter.get('/vaccination/schedules', listSchedules);
healthModuleRouter.get('/treatments', listTreatments);
healthModuleRouter.post('/vaccination/schedules', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'FARM_OPERATOR'), createSchedule);
healthModuleRouter.post('/vaccination', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'FARM_OPERATOR'), recordVaccination);
healthModuleRouter.post('/treatments', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'FARM_OPERATOR'), recordTreatment);
