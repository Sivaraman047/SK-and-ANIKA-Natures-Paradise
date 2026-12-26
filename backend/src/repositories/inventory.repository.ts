import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';
import { ApplicationError } from '../middleware/error.js';

export interface MortalityInput extends Record<string, unknown> { mortality_date: string; batch_id: number; shed_id?: number; number_dead: number; age_days?: number; reason?: string; suspected_disease?: string; disposal_method?: string; remarks?: string; }
export interface TransferInput extends Record<string, unknown> { batch_id: number; from_shed_id: number; to_shed_id: number; quantity: number; movement_date: string; reason?: string; }

async function lockInventory(connection: oracledb.Connection, batchId: number): Promise<number> {
  const result = await connection.execute<{ CURRENT_LIVE_QUANTITY: number; STATUS: string }>(
    `SELECT i.current_live_quantity, b.status FROM batch_inventory i JOIN batch_master b ON b.batch_id = i.batch_id WHERE i.batch_id = :batchId FOR UPDATE`,
    { batchId }, { outFormat: oracledb.OUT_FORMAT_OBJECT });
  const row = result.rows?.[0];
  if (!row) throw new ApplicationError('Batch inventory not found', 404, 'BATCH_INVENTORY_NOT_FOUND');
  if (row.STATUS !== 'ACTIVE') throw new ApplicationError('Closed or inactive batches cannot accept transactions', 400, 'BATCH_NOT_ACTIVE');
  return row.CURRENT_LIVE_QUANTITY;
}

export class InventoryRepository {
  async listMortality(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT m.*, b.batch_number, s.shed_name FROM mortality_transaction m
         JOIN batch_master b ON b.batch_id = m.batch_id
         LEFT JOIN shed_master s ON s.shed_id = m.shed_id
         ORDER BY m.mortality_date DESC`,
        [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
      return result.rows ?? [];
    } finally { await connection.close(); }
  }

  async recordMortality(input: MortalityInput, userId?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const currentLive = await lockInventory(connection, input.batch_id);
      if (input.number_dead > currentLive) throw new ApplicationError('Mortality quantity cannot exceed current live birds', 400, 'MORTALITY_EXCEEDS_LIVE');
      const inserted = await connection.execute<{ MORTALITY_ID: number }>(
        `INSERT INTO mortality_transaction (mortality_date, batch_id, shed_id, number_dead, age_days, reason, suspected_disease, disposal_method, reported_by, remarks, created_by)
         VALUES (TO_DATE(:mortality_date, 'YYYY-MM-DD'), :batch_id, :shed_id, :number_dead, :age_days, :reason, :suspected_disease, :disposal_method, :reported_by, :remarks, :created_by)
         RETURNING mortality_id INTO :mortality_id`,
        { ...input, reported_by: userId, created_by: userId, mortality_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } });
      const outBinds = inserted.outBinds as { mortality_id?: number };
      await connection.execute(
        `UPDATE batch_inventory SET mortality_quantity = mortality_quantity + :quantity, current_live_quantity = current_live_quantity - :quantity, last_calculated_date = SYSTIMESTAMP WHERE batch_id = :batchId`,
        { quantity: input.number_dead, batchId: input.batch_id });
      await connection.commit();
      return outBinds.mortality_id as number;
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }

  async transfer(input: TransferInput, userId?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const currentLive = await lockInventory(connection, input.batch_id);
      if (input.quantity > currentLive) throw new ApplicationError('Transfer quantity cannot exceed current live birds', 400, 'TRANSFER_EXCEEDS_LIVE');
      const inserted = await connection.execute<{ MOVEMENT_ID: number }>(
        `INSERT INTO chicken_movement (batch_id, from_shed_id, to_shed_id, movement_type, quantity, movement_date, reason, status, created_by)
         VALUES (:batch_id, :from_shed_id, :to_shed_id, 'SHED_TRANSFER', :quantity, TO_DATE(:movement_date, 'YYYY-MM-DD'), :reason, 'POSTED', :created_by)
         RETURNING movement_id INTO :movement_id`,
        { ...input, created_by: userId, movement_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } });
      const outBinds = inserted.outBinds as { movement_id?: number };
      await connection.execute(
        `UPDATE batch_inventory SET transfer_out_quantity = transfer_out_quantity + :quantity, transfer_in_quantity = transfer_in_quantity + :quantity, last_calculated_date = SYSTIMESTAMP WHERE batch_id = :batchId`,
        { quantity: input.quantity, batchId: input.batch_id });
      await connection.commit();
      return outBinds.movement_id as number;
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }
}
