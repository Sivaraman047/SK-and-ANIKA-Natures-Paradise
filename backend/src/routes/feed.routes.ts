import { Router } from 'express';
import { requireAuthentication, requireRoles } from '../middleware/auth.js';
import { consumeFeed, getFeedConsumption, getFeedStock, purchaseFeed } from '../controllers/feed.controller.js';

export const feedRouter = Router();
feedRouter.get('/consumption', getFeedConsumption);
feedRouter.get('/stock', getFeedStock);
feedRouter.post('/purchase', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'FARM_OPERATOR'), purchaseFeed);
feedRouter.post('/consumption', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'FARM_OPERATOR'), consumeFeed);
