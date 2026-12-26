import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import type { ApiError } from '../types/api.js';

export class ApplicationError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 500,
    public readonly errorCode = 'INTERNAL_SERVER_ERROR',
    public readonly details?: Array<{ field?: string; message: string }>
  ) {
    super(message);
    this.name = 'ApplicationError';
  }
}

export const notFoundMiddleware: RequestHandler = (request, response) => {
  response.status(404).json({
    success: false,
    message: `Route not found: ${request.method} ${request.path}`,
    errorCode: 'ROUTE_NOT_FOUND',
    meta: { requestId: request.requestId, timestamp: new Date().toISOString() }
  } satisfies ApiError);
};

export const errorMiddleware: ErrorRequestHandler = (error, request, response, _next) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const databaseError = error as { code?: string; message?: string };
  let statusCode = 500;
  let message = 'An unexpected server error occurred';
  let errorCode = 'INTERNAL_SERVER_ERROR';
  let errors: Array<{ field?: string; message: string }> | undefined;

  if (error instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed';
    errorCode = 'VALIDATION_ERROR';
    errors = error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
  } else if (error instanceof ApplicationError) {
    statusCode = error.statusCode;
    message = error.message;
    errorCode = error.errorCode;
    errors = error.details;
  } else if (databaseError.code === 'ORA-02291') {
    statusCode = 400;
    errorCode = 'INVALID_REFERENCE';
    message = databaseError.message?.includes('FK_EGG_BATCH') ? 'Batch ID was not found' : databaseError.message?.includes('FK_EGG_SHED') ? 'Shed ID was not found' : 'A referenced record was not found';
  } else if (databaseError.code === 'ORA-00942') {
    statusCode = 503;
    errorCode = 'DATABASE_SCHEMA_NOT_READY';
    message = databaseError.message?.includes('EGG_SALES') || request.path.includes('egg-sales') || request.path.includes('sales-history') ? 'Egg sales tables are not installed. Apply the latest database schema and restart the API.' : 'A required database table is not available';
  }

  if (!isProduction) console.error(error);
  response.status(statusCode).json({
    success: false,
    message,
    errorCode,
    ...(errors ? { errors } : {}),
    meta: { requestId: request.requestId, timestamp: new Date().toISOString() }
  } satisfies ApiError);
};
