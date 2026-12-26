import type { RequestHandler } from 'express';
import { ActivityRepository } from '../repositories/activity.repository.js';
import { activitySchema } from '../validators/activity.validators.js';

const repository = new ActivityRepository();
const meta = (request: { requestId: string }) => ({ requestId: request.requestId, timestamp: new Date().toISOString() });

export const listActivities: RequestHandler = async (request, response, next) => {
  try {
    response.json({ success: true, message: 'Daily activities retrieved', data: await repository.list(), meta: meta(request) });
  } catch (error) {
    next(error);
  }
};

export const createActivity: RequestHandler = async (request, response, next) => {
  try {
    const activityId = await repository.create(activitySchema.parse(request.body), request.user?.userId);
    response.status(201).json({ success: true, message: 'Daily activity recorded successfully', data: { activityId }, meta: meta(request) });
  } catch (error) {
    next(error);
  }
};