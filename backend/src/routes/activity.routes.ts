import { Router } from 'express';
import { requireAuthentication, requireRoles } from '../middleware/auth.js';
import { createActivity, listActivities } from '../controllers/activity.controller.js';

export const activityRouter = Router();
activityRouter.get('/', listActivities);
activityRouter.post('/', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'FARM_OPERATOR'), createActivity);