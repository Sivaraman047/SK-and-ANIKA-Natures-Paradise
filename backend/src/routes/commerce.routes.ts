import { Router } from 'express';
import { requireAuthentication, requireRoles } from '../middleware/auth.js';
import { createEgg, createEggSale, createSale, listEggSales, listEggs, listSales, listSalesHistory } from '../controllers/commerce.controller.js';

export const commerceRouter = Router();
commerceRouter.get('/egg-production', listEggs);
commerceRouter.get('/sales', listSales);
commerceRouter.get('/egg-sales', listEggSales);
commerceRouter.get('/sales-history', listSalesHistory);
commerceRouter.post('/egg-production', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'FARM_OPERATOR'), createEgg);
commerceRouter.post('/sales', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'ACCOUNTANT'), createSale);
commerceRouter.post('/egg-sales', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'FARM_OPERATOR', 'ACCOUNTANT'), createEggSale);
