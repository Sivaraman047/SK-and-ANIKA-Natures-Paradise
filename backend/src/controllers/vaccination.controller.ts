import type { RequestHandler } from 'express';
import { HealthRepository } from '../repositories/health.repository.js';
import { treatmentSchema, vaccinationSchema, vaccinationScheduleSchema } from '../validators/health.validators.js';

const repository = new HealthRepository();
const meta = (request: { requestId: string }) => ({ requestId: request.requestId, timestamp: new Date().toISOString() });
export const listTreatments: RequestHandler = async (request, response, next) => { try { response.json({ success: true, message: 'Treatments retrieved', data: await repository.treatments(), meta: meta(request) }); } catch (error) { next(error); } };
export const listSchedules: RequestHandler = async (request, response, next) => { try { response.json({ success: true, message: 'Vaccination schedules retrieved', data: await repository.schedules(), meta: meta(request) }); } catch (error) { next(error); } };
export const createSchedule: RequestHandler = async (request, response, next) => { try { const id = await repository.schedule(vaccinationScheduleSchema.parse(request.body), request.user?.userId); response.status(201).json({ success: true, message: 'Vaccination scheduled successfully', data: { scheduleId: id }, meta: meta(request) }); } catch (error) { next(error); } };
export const recordVaccination: RequestHandler = async (request, response, next) => { try { const id = await repository.vaccinate(vaccinationSchema.parse(request.body), request.user?.userId); response.status(201).json({ success: true, message: 'Vaccination recorded successfully', data: { vaccinationId: id }, meta: meta(request) }); } catch (error) { next(error); } };
export const recordTreatment: RequestHandler = async (request, response, next) => { try { const id = await repository.treatment(treatmentSchema.parse(request.body), request.user?.userId); response.status(201).json({ success: true, message: 'Treatment recorded successfully', data: { treatmentId: id }, meta: meta(request) }); } catch (error) { next(error); } };
