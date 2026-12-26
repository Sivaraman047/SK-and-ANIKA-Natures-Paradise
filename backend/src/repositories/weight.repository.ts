import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';
import { ApplicationError } from '../middleware/error.js';

export interface WeightInput extends Record<string, unknown> { weight_date: string; batch_id: number; number_of_birds: number; total_sample_weight: number; minimum_weight?: number; maximum_weight?: number; target_weight?: number; remarks?: string; }

export class WeightRepository {
  async list(batchId?: number): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try { const result = await connection.execute<Record<string, unknown>>(`SELECT w.*, b.batch_number FROM weight_transaction w JOIN batch_master b ON b.batch_id = w.batch_id WHERE (:batchId IS NULL OR w.batch_id = :batchId) ORDER BY w.weight_date DESC`, { batchId: batchId ?? null }, { outFormat: oracledb.OUT_FORMAT_OBJECT }); return result.rows ?? []; } finally { await connection.close(); }
  }

  async create(input: WeightInput, userId?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const batch = await connection.execute(`SELECT batch_id FROM batch_master WHERE batch_id = :batchId AND status IN ('ACTIVE', 'COMPLETED')`, { batchId: input.batch_id });
      if (!batch.rows?.length) throw new ApplicationError('Batch not found or unavailable for weight recording', 400, 'INVALID_BATCH');
      const average = input.total_sample_weight / input.number_of_birds;
      const target = input.target_weight ?? null;
      const difference = target === null ? null : average - target;
      const growth = target && target > 0 ? (average / target) * 100 : null;
      const result = await connection.execute<{ WEIGHT_ID: number }>(`INSERT INTO weight_transaction (weight_date, batch_id, number_of_birds, total_sample_weight, average_weight, minimum_weight, maximum_weight, target_weight, weight_difference, growth_percentage, remarks, created_by) VALUES (TO_DATE(:weight_date, 'YYYY-MM-DD'), :batch_id, :number_of_birds, :total_sample_weight, :average_weight, :minimum_weight, :maximum_weight, :target_weight, :weight_difference, :growth_percentage, :remarks, :created_by) RETURNING weight_id INTO :weight_id`, { ...input, average_weight: average, target_weight: target, weight_difference: difference, growth_percentage: growth, created_by: userId, weight_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } });
      await connection.commit();
      const binds = result.outBinds as unknown as { weight_id?: number; WEIGHT_ID?: number };
      return (binds.weight_id ?? binds.WEIGHT_ID) as number;
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }

  async performance(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try { const result = await connection.execute<Record<string, unknown>>(`SELECT b.batch_id, b.batch_number, b.status, i.current_live_quantity, i.mortality_quantity, w.average_weight, w.target_weight, w.weight_difference, w.growth_percentage, NVL(fc.feed_consumed, 0) AS feed_consumed FROM batch_master b JOIN batch_inventory i ON i.batch_id = b.batch_id LEFT JOIN (SELECT batch_id, average_weight, target_weight, weight_difference, growth_percentage, ROW_NUMBER() OVER (PARTITION BY batch_id ORDER BY weight_date DESC, weight_id DESC) rn FROM weight_transaction) w ON w.batch_id = b.batch_id AND w.rn = 1 LEFT JOIN (SELECT batch_id, SUM(quantity) feed_consumed FROM feed_consumption GROUP BY batch_id) fc ON fc.batch_id = b.batch_id WHERE b.status IN ('ACTIVE', 'COMPLETED') ORDER BY b.batch_number`, [], { outFormat: oracledb.OUT_FORMAT_OBJECT }); return result.rows ?? []; } finally { await connection.close(); }
  }
}
