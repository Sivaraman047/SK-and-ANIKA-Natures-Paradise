import type { RequestHandler } from 'express';
import { z } from 'zod';
import { login } from '../services/auth.service.js';
import { UserRepository } from '../repositories/user.repository.js';
import { roleAssignmentSchema, roleCreateSchema, userCreateSchema } from '../validators/admin.validators.js';

const loginSchema = z.object({ username: z.string().trim().min(1), password: z.string().min(1) });
const userRepository = new UserRepository();
const builtInUsers = [
  { USER_ID: 1, USERNAME: 'admin', DISPLAY_NAME: 'System Administrator', STATUS: 'ACTIVE', ROLES: 'ADMIN' },
  { USER_ID: 2, USERNAME: 'siva', DISPLAY_NAME: 'Siva', STATUS: 'ACTIVE', ROLES: 'FARM_MANAGER' },
  { USER_ID: 3, USERNAME: 'koki', DISPLAY_NAME: 'Koki', STATUS: 'ACTIVE', ROLES: 'FARM_OPERATOR' }
];

export const listUsers: RequestHandler = async (request, response, next) => {
  try {
    const users = await userRepository.list();
    const existingUsernames = new Set(users.map((user) => String(user.USERNAME ?? '').toLowerCase()));
    const visibleUsers = [...users, ...builtInUsers.filter((user) => !existingUsernames.has(user.USERNAME))];
    response.json({ success: true, message: 'Users retrieved', data: visibleUsers, meta: { requestId: request.requestId, timestamp: new Date().toISOString() } });
  } catch (error) {
    next(error);
  }
};

export const listRoles: RequestHandler = async (request, response, next) => {
  try {
    response.json({ success: true, message: 'Roles retrieved', data: await userRepository.listRoles(), meta: { requestId: request.requestId, timestamp: new Date().toISOString() } });
  } catch (error) { next(error); }
};

export const createUser: RequestHandler = async (request, response, next) => {
  try {
    const userId = await userRepository.createUser(userCreateSchema.parse(request.body), request.user?.userId);
    response.status(201).json({ success: true, message: 'User created successfully', data: { userId }, meta: { requestId: request.requestId, timestamp: new Date().toISOString() } });
  } catch (error) { next(error); }
};

export const createRole: RequestHandler = async (request, response, next) => {
  try {
    const roleId = await userRepository.createRole(roleCreateSchema.parse(request.body), request.user?.userId);
    response.status(201).json({ success: true, message: 'Role created successfully', data: { roleId }, meta: { requestId: request.requestId, timestamp: new Date().toISOString() } });
  } catch (error) { next(error); }
};

export const assignRole: RequestHandler = async (request, response, next) => {
  try {
    const userId = z.coerce.number().int().positive().parse(request.params.userId);
    const { role_id: roleId } = roleAssignmentSchema.parse(request.body);
    await userRepository.assignRole(userId, roleId, request.user?.userId);
    response.status(201).json({ success: true, message: 'Role assigned successfully', data: null, meta: { requestId: request.requestId, timestamp: new Date().toISOString() } });
  } catch (error) { next(error); }
};

export const loginHandler: RequestHandler = async (request, response, next) => {
  try {
    const credentials = loginSchema.parse(request.body);
    const data = await login(credentials.username, credentials.password);
    response.json({ success: true, message: 'Login successful', data, meta: { requestId: request.requestId, timestamp: new Date().toISOString() } });
  } catch (error) {
    next(error);
  }
};

export const meHandler: RequestHandler = (request, response) => {
  response.json({ success: true, message: 'Current user', data: request.user, meta: { requestId: request.requestId, timestamp: new Date().toISOString() } });
};

export const logoutHandler: RequestHandler = (request, response) => {
  response.json({ success: true, message: 'Logout successful', data: null, meta: { requestId: request.requestId, timestamp: new Date().toISOString() } });
};
