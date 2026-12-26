import { ApplicationError } from '../middleware/error.js';
import { BatchRepository, type BatchInput } from '../repositories/batch.repository.js';

const repository = new BatchRepository();

export const batchService = {
  list: () => repository.list(),
  async get(id: number) {
    const batch = await repository.findById(id);
    if (!batch) throw new ApplicationError('Batch not found', 404, 'BATCH_NOT_FOUND');
    return batch;
  },
  async create(input: BatchInput, createdBy?: number) {
    try { return await repository.create(input, createdBy); }
    catch (error) {
      if (error instanceof Error && error.message === 'FARM_NOT_FOUND') throw new ApplicationError('Farm not found or inactive', 400, 'INVALID_FARM');
      if (error instanceof Error && error.message === 'SHED_NOT_FOUND') throw new ApplicationError('Shed not found, inactive, or not assigned to this farm', 400, 'INVALID_SHED');
      if (error instanceof Error && error.message === 'BREED_NOT_FOUND') throw new ApplicationError('Breed not found or inactive', 400, 'INVALID_BREED');
      throw error;
    }
  }
};
