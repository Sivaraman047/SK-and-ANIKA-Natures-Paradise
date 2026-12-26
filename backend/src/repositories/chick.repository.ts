import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';

export class ChickRepository {
  async list(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT * FROM chick_master ORDER BY hatch_date DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return result.rows ?? [];
    } finally {
      await connection.close();
    }
  }

  async update(chickId: string, input: Record<string, any>): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(
        `UPDATE chick_master SET hatch_batch_id = :hatch_batch_id, family_id = :family_id, father_id = :father_id, mother_id = :mother_id, hatch_date = TO_DATE(:hatch_date,'YYYY-MM-DD'), sex = :sex, initial_weight = :initial_weight, current_weight = :current_weight, health_status = :health_status, vaccination_status = :vaccination_status, grade = :grade, status = :status, sale_status = :sale_status, updated_date = SYSTIMESTAMP WHERE chick_id = :chick_id`,
        {
          chick_id: chickId,
          hatch_batch_id: input.hatchBatchId ?? input.hatch_batch_id,
          family_id: input.familyId ?? input.family_id,
          father_id: input.fatherId ?? input.father_id,
          mother_id: input.motherId ?? input.mother_id,
          hatch_date: input.hatchDate,
          sex: input.sex,
          initial_weight: input.initialWeight ?? input.initial_weight,
          current_weight: input.currentWeight ?? input.current_weight,
          health_status: input.healthStatus ?? input.health_status,
          vaccination_status: input.vaccinationStatus ?? input.vaccination_status,
          grade: input.grade,
          status: input.status ?? 'ACTIVE',
          sale_status: input.saleStatus ?? input.sale_status ?? 'AVAILABLE_FOR_SALE'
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

  async delete(chickId: string): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(`DELETE FROM chick_master WHERE chick_id = :chick_id`, { chick_id: chickId });
      await connection.commit();
    } finally {
      await connection.close();
    }
  }

  async create(input: Record<string, any>, createdBy?: number): Promise<string> {
    const connection = await getDatabasePool().getConnection();
    try {
      const chickId = input.chickId ?? input.chick_id ?? `CHICK-${Date.now()}`;
      await connection.execute(
        `INSERT INTO chick_master (chick_id, hatch_batch_id, family_id, father_id, mother_id, hatch_date, sex, initial_weight, status, sale_status, created_by)
         VALUES (:chick_id, :hatch_batch_id, :family_id, :father_id, :mother_id, TO_DATE(:hatch_date,'YYYY-MM-DD'), :sex, :initial_weight, :status, :sale_status, :created_by)`,
        {
          chick_id: chickId,
          hatch_batch_id: input.hatchBatchId ?? input.hatch_batch_id,
          family_id: input.familyId ?? input.family_id,
          father_id: input.fatherId ?? input.father_id,
          mother_id: input.motherId ?? input.mother_id,
          hatch_date: input.hatchDate,
          sex: input.sex,
          initial_weight: input.initialWeight ?? input.initial_weight,
          status: input.status ?? 'ACTIVE',
          sale_status: input.saleStatus ?? input.sale_status ?? 'AVAILABLE_FOR_SALE',
          created_by: createdBy
        }
      );
      await connection.commit();
      return chickId;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      await connection.close();
    }
  }
}
