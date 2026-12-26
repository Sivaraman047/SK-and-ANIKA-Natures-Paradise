import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';

export class BreedingFamilyRepository {
  async list(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT * FROM breeding_family ORDER BY created_date DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return result.rows ?? [];
    } finally {
      await connection.close();
    }
  }

  async getById(familyId: string): Promise<Record<string, unknown> | null> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT * FROM breeding_family WHERE family_id = :family_id`,
        { family_id: familyId },
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return (result.rows && result.rows[0]) ?? null;
    } finally {
      await connection.close();
    }
  }

  async create(input: Record<string, any>, createdBy?: number): Promise<string> {
    const connection = await getDatabasePool().getConnection();
    try {
      const familyId = input.familyId ?? input.family_id ?? `FAM-${Date.now()}`;
      await connection.execute(
        `INSERT INTO breeding_family (family_id, family_name, generation, breeding_male_id, breeding_female_ids, start_date, pen, status, notes, created_by)
         VALUES (:family_id, :family_name, :generation, :breeding_male_id, :breeding_female_ids, TO_DATE(:start_date,'YYYY-MM-DD'), :pen, :status, :notes, :created_by)`,
        {
          family_id: familyId,
          family_name: input.familyName ?? input.family_name ?? familyId,
          generation: input.generation,
          breeding_male_id: input.maleId ?? input.breeding_male_id,
          breeding_female_ids: (input.femaleIds ?? input.breeding_female_ids) ? (Array.isArray(input.femaleIds) ? (input.femaleIds as string[]).join(',') : input.femaleIds) : null,
          start_date: input.startDate,
          pen: input.pen,
          status: input.status ?? 'PLANNED',
          notes: input.notes,
          created_by: createdBy
        }
      );
      await connection.commit();
      return familyId;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      await connection.close();
    }
  }

  async update(familyId: string, input: Record<string, any>): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(
        `UPDATE breeding_family SET family_name = :family_name, generation = :generation, breeding_male_id = :breeding_male_id, breeding_female_ids = :breeding_female_ids, start_date = TO_DATE(:start_date,'YYYY-MM-DD'), end_date = TO_DATE(:end_date,'YYYY-MM-DD'), pen = :pen, status = :status, notes = :notes, updated_date = SYSTIMESTAMP WHERE family_id = :family_id`,
        {
          family_id: familyId,
          family_name: input.familyName ?? input.family_name,
          generation: input.generation,
          breeding_male_id: input.maleId ?? input.breeding_male_id,
          breeding_female_ids: (input.femaleIds ?? input.breeding_female_ids) ? (Array.isArray(input.femaleIds) ? (input.femaleIds as string[]).join(',') : input.femaleIds) : null,
          start_date: input.startDate,
          end_date: input.endDate,
          pen: input.pen,
          status: input.status,
          notes: input.notes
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

  async delete(familyId: string): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(`DELETE FROM breeding_family WHERE family_id = :family_id`, { family_id: familyId });
      await connection.commit();
    } finally {
      await connection.close();
    }
  }
}
