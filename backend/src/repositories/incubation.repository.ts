import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';

export class IncubationRepository {
  async list(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT * FROM incubation_batch ORDER BY set_date DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return result.rows ?? [];
    } finally {
      await connection.close();
    }
  }

  async update(batchId: string, input: Record<string, any>): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(
        `UPDATE incubation_batch SET family_id = :family_id, eggs_set = :eggs_set, set_date = TO_DATE(:set_date,'YYYY-MM-DD'), expected_hatch_date = TO_DATE(:expected_hatch_date,'YYYY-MM-DD'), fertile_eggs = :fertile_eggs, infertile_eggs = :infertile_eggs, hatched_chicks = :hatched_chicks, dead_in_shell = :dead_in_shell, weak_chicks = :weak_chicks, hatch_rate = :hatch_rate, fertility_rate = :fertility_rate, incubator_id = :incubator_id, temperature = :temperature, humidity = :humidity, remarks = :remarks, updated_date = SYSTIMESTAMP WHERE batch_id = :batch_id`,
        {
          batch_id: batchId,
          family_id: input.familyId ?? input.family_id,
          eggs_set: input.eggsSet ?? input.eggs_set,
          set_date: input.setDate,
          expected_hatch_date: input.expectedHatchDate,
          fertile_eggs: input.fertileEggs ?? input.fertile_eggs,
          infertile_eggs: input.infertileEggs ?? input.infertile_eggs,
          hatched_chicks: input.hatchedChicks ?? input.hatched_chicks,
          dead_in_shell: input.deadInShell ?? input.dead_in_shell,
          weak_chicks: input.weakChicks ?? input.weak_chicks,
          hatch_rate: input.hatchRate ?? input.hatch_rate,
          fertility_rate: input.fertilityRate ?? input.fertility_rate,
          incubator_id: input.incubatorId ?? input.incubator_id,
          temperature: input.temperature,
          humidity: input.humidity,
          remarks: input.remarks
        }
      );
      await connection.commit();
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      await connection.close();
    }
  }

  async delete(batchId: string): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(`DELETE FROM incubation_batch WHERE batch_id = :batch_id`, { batch_id: batchId });
      await connection.commit();
    } finally {
      await connection.close();
    }
  }

  async create(input: Record<string, any>, createdBy?: number): Promise<string> {
    const connection = await getDatabasePool().getConnection();
    try {
      const batchId = input.batchId ?? input.batch_id ?? `BATCH-${Date.now()}`;
      await connection.execute(
        `INSERT INTO incubation_batch (batch_id, family_id, eggs_set, set_date, expected_hatch_date, incubator_id, remarks, created_by)
         VALUES (:batch_id, :family_id, :eggs_set, TO_DATE(:set_date,'YYYY-MM-DD'), TO_DATE(:expected_hatch_date,'YYYY-MM-DD'), :incubator_id, :remarks, :created_by)`,
        {
          batch_id: batchId,
          family_id: input.familyId ?? input.family_id,
          eggs_set: input.eggsSet ?? input.eggs_set,
          set_date: input.setDate,
          expected_hatch_date: input.expectedHatchDate,
          incubator_id: input.incubatorId,
          remarks: input.remarks,
          created_by: createdBy
        }
      );
      await connection.commit();
      return batchId;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      await connection.close();
    }
  }
}
