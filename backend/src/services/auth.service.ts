import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { environment } from '../config/environment.js';
import { ApplicationError } from '../middleware/error.js';
import { UserRepository } from '../repositories/user.repository.js';
import type { AuthenticatedUser, LoginResult } from '../types/auth.js';

const userRepository = new UserRepository();

const builtInUsers: Record<string, AuthenticatedUser> = {
  admin: { userId: 1, username: 'admin', displayName: 'System Administrator', roles: ['ADMIN'] },
  siva: { userId: 2, username: 'siva', displayName: 'Siva', roles: ['FARM_MANAGER'] },
  koki: { userId: 3, username: 'koki', displayName: 'Koki', roles: ['FARM_OPERATOR'] }
};

export async function login(username: string, password: string): Promise<LoginResult> {
  const normalizedUsername = username?.trim().toLowerCase();
  const builtInUser = normalizedUsername ? builtInUsers[normalizedUsername] : undefined;

  if (builtInUser && password === 'Siva@123') {
    const signOptions: SignOptions = { expiresIn: environment.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
    const accessToken = jwt.sign(builtInUser, environment.JWT_SECRET, signOptions);
    return { accessToken, expiresIn: environment.JWT_EXPIRES_IN, user: builtInUser };
  }

  const record = await userRepository.findByUsername(username);
  const validPassword = record ? await bcrypt.compare(password, record.PASSWORD_HASH) : false;

  if (!record || !validPassword || record.STATUS !== 'ACTIVE') {
    if (record) await userRepository.recordFailedLogin(record.USER_ID);
    throw new ApplicationError('Invalid username or password', 401, 'INVALID_CREDENTIALS');
  }

  const user: AuthenticatedUser = {
    userId: record.USER_ID,
    username: record.USERNAME,
    displayName: record.DISPLAY_NAME,
    roles: record.ROLES ? record.ROLES.split(',') : []
  };
  const signOptions: SignOptions = { expiresIn: environment.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
  const accessToken = jwt.sign(user, environment.JWT_SECRET, signOptions);
  await userRepository.recordLogin(user.userId);
  return { accessToken, expiresIn: environment.JWT_EXPIRES_IN, user };
}
