import { Router } from 'express';
import { requireAuthentication, requireRoles } from '../middleware/auth.js';
import { createExpense, createIncome, dashboard, expenses, income, profitability } from '../controllers/finance.controller.js';
export const financeRouter = Router();
financeRouter.get('/expenses', expenses); financeRouter.post('/expenses', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'ACCOUNTANT'), createExpense);
financeRouter.get('/income', income); financeRouter.post('/income', requireAuthentication, requireRoles('ADMIN', 'FARM_MANAGER', 'ACCOUNTANT'), createIncome);
financeRouter.get('/reports/dashboard', dashboard); financeRouter.get('/reports/profitability', profitability);
