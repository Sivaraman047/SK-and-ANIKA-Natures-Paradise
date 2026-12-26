import { ApplicationError } from '../middleware/error.js';
import { MasterRepository } from '../repositories/master.repository.js';

export class MasterService {
  constructor(private readonly repository: MasterRepository, private readonly label: string) {}

  list(): Promise<Record<string, unknown>[]> { return this.repository.list(); }

  async get(id: number): Promise<Record<string, unknown>> {
    const record = await this.repository.findById(id);
    if (!record) throw new ApplicationError(`${this.label} not found`, 404, `${this.label.toUpperCase()}_NOT_FOUND`);
    return record;
  }

  create(values: Record<string, unknown>): Promise<number> { return this.repository.create(values); }

  async update(id: number, values: Record<string, unknown>): Promise<void> {
    if (!await this.repository.update(id, values)) throw new ApplicationError(`${this.label} not found`, 404, `${this.label.toUpperCase()}_NOT_FOUND`);
  }

  async remove(id: number): Promise<void> {
    if (!await this.repository.delete(id)) throw new ApplicationError(`${this.label} not found`, 404, `${this.label.toUpperCase()}_NOT_FOUND`);
  }
}
