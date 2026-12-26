import type { RequestHandler } from 'express';
import { getHealthStatus } from '../services/health.service.js';

export const getHealth: RequestHandler = async (request, response, next) => {
  try {
    const data = await getHealthStatus();
    response.status(data.database === 'up' ? 200 : 503).json({
      success: data.database === 'up',
      message: data.database === 'up' ? 'NKFMS API is healthy' : 'Database is unavailable',
      data,
      meta: { requestId: request.requestId, timestamp: new Date().toISOString() }
    });
  } catch (error) {
    next(error);
  }
};
