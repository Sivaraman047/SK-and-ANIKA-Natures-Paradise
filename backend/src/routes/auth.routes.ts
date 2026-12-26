import { Router } from 'express';
import { assignRole, createRole, createUser, listRoles, listUsers, loginHandler, logoutHandler, meHandler } from '../controllers/auth.controller.js';
import { requireAuthentication, requireRoles } from '../middleware/auth.js';

export const authRouter = Router();
authRouter.get('/users', requireAuthentication, requireRoles('ADMIN'), listUsers);
authRouter.post('/users', requireAuthentication, requireRoles('ADMIN'), createUser);
authRouter.get('/roles', requireAuthentication, requireRoles('ADMIN'), listRoles);
authRouter.post('/roles', requireAuthentication, requireRoles('ADMIN'), createRole);
authRouter.post('/users/:userId/roles', requireAuthentication, requireRoles('ADMIN'), assignRole);
authRouter.post('/login', loginHandler);
authRouter.post('/logout', requireAuthentication, logoutHandler);
authRouter.get('/me', requireAuthentication, meHandler);
