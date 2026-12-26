import type { RequestHandler } from 'express';
import { feedConsumptionSchema, feedPurchaseSchema } from '../validators/feed.validators.js';
import { FeedRepository } from '../repositories/feed.repository.js';

const repository = new FeedRepository();
const meta = (request: { requestId: string }) => ({ requestId: request.requestId, timestamp: new Date().toISOString() });

export const getFeedConsumption: RequestHandler = async (request, response, next) => { try { response.json({ success: true, message: 'Feed consumption retrieved', data: await repository.consumption(), meta: meta(request) }); } catch (error) { next(error); } };
export const getFeedStock: RequestHandler = async (request, response, next) => { try { response.json({ success: true, message: 'Feed stock retrieved', data: await repository.stock(), meta: meta(request) }); } catch (error) { next(error); } };
export const purchaseFeed: RequestHandler = async (request, response, next) => { try { const id = await repository.purchase(feedPurchaseSchema.parse(request.body), request.user?.userId); response.status(201).json({ success: true, message: 'Feed purchase recorded successfully', data: { feedPurchaseId: id }, meta: meta(request) }); } catch (error) { next(error); } };
export const consumeFeed: RequestHandler = async (request, response, next) => { try { const id = await repository.consume(feedConsumptionSchema.parse(request.body), request.user?.userId); response.status(201).json({ success: true, message: 'Feed consumption recorded successfully', data: { feedConsumptionId: id }, meta: meta(request) }); } catch (error) { next(error); } };
