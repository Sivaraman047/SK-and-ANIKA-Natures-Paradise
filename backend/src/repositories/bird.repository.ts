import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';
import type { Repository } from './repository.js';

export class BirdRepository {
  async list(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT b.* FROM bird_master b ORDER BY b.created_date DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return result.rows ?? [];
    } finally {
      await connection.close();
    }
  }

  async getById(birdId: string): Promise<Record<string, unknown> | null> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT * FROM bird_master WHERE bird_id = :bird_id`,
        { bird_id: birdId },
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
      const birdId = input.bird_id ?? input.birdId ?? input.id ?? `BIRD-${Date.now()}`;
      await connection.execute(
        `INSERT INTO bird_master (bird_id, farm_id, source, source_farm, breed, breed_status, sex, hatch_date, generation, family_id, father_id, mother_id, current_status, created_by)
         VALUES (:bird_id, :farm_id, :source, :source_farm, :breed, :breed_status, :sex, TO_DATE(:hatch_date,'YYYY-MM-DD'), :generation, :family_id, :father_id, :mother_id, :current_status, :created_by)`,
        {
          bird_id: birdId,
          farm_id: input.farm_id ?? input.farmId,
          source: input.source,
          source_farm: input.sourceFarm,
          breed: input.breed,
          breed_status: input.breedStatus ?? input.breed_status,
          sex: input.sex,
          hatch_date: input.hatchDate,
          generation: input.generation,
          family_id: input.familyId ?? input.family,
          father_id: input.fatherId ?? input.father_id,
          mother_id: input.motherId ?? input.mother_id,
          current_status: input.currentStatus ?? input.current_status ?? 'ACTIVE',
          created_by: createdBy
        }
      );
      await connection.commit();
      return birdId;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      await connection.close();
    }
  }

  async update(birdId: string, input: Record<string, any>): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(
        `UPDATE bird_master SET breed = :breed, breed_status = :breed_status, current_status = :current_status, family_id = :family_id, father_id = :father_id, mother_id = :mother_id, updated_date = SYSTIMESTAMP WHERE bird_id = :bird_id`,
        {
          bird_id: birdId,
          breed: input.breed,
          breed_status: input.breedStatus ?? input.breed_status,
          current_status: input.currentStatus ?? input.current_status,
          family_id: input.familyId ?? input.family,
          father_id: input.fatherId ?? input.father_id,
          mother_id: input.motherId ?? input.mother_id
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

  async delete(birdId: string): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(`DELETE FROM bird_master WHERE bird_id = :bird_id`, { bird_id: birdId });
      await connection.commit();
    } finally {
      await connection.close();
    }
  }
}
