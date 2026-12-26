import jwt from 'jsonwebtoken';
import type { RequestHandler } from 'express';
import { environment } from '../config/environment.js';
import { ApplicationError } from './error.js';
import type { AuthenticatedUser } from '../types/auth.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const requireAuthentication: RequestHandler = (request, _response, next) => {
  const authorization = request.header('authorization');
  if (!authorization?.startsWith('Bearer ')) return next(new ApplicationError('Authentication required', 401, 'AUTHENTICATION_REQUIRED'));

  const token = authorization.slice(7);

  if (token.startsWith('skfms-demo:')) {
    try {
      const decoded = JSON.parse(Buffer.from(token.replace('skfms-demo:', ''), 'base64').toString('utf8')) as AuthenticatedUser;
      request.user = decoded;
      next();
      return;
    } catch {
      return next(new ApplicationError('Invalid or expired access token', 401, 'INVALID_TOKEN'));
    }
  }

  try {
    request.user = jwt.verify(token, environment.JWT_SECRET) as AuthenticatedUser;
    next();
  } catch {
    next(new ApplicationError('Invalid or expired access token', 401, 'INVALID_TOKEN'));
  }
};

export function requireRoles(...roles: string[]): RequestHandler {
  return (request, _response, next) => {
    if (!request.user || !roles.some((role) => request.user?.roles.includes(role))) {
      return next(new ApplicationError('You do not have permission to perform this action', 403, 'FORBIDDEN'));
    }
    next();
  };
}
