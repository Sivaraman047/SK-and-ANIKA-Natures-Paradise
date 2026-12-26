import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';

export class EggRepository {
  async list(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT * FROM hatching_egg ORDER BY collection_date DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return result.rows ?? [];
    } finally {
      await connection.close();
    }
  }

  async update(eggId: string, input: Record<string, any>): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(
        `UPDATE hatching_egg SET family_id = :family_id, hen_id = :hen_id, egg_weight = :egg_weight, shape = :shape, shell_quality = :shell_quality, selected_flag = :selected_flag, status = :status, updated_date = SYSTIMESTAMP WHERE egg_id = :egg_id`,
        {
          egg_id: eggId,
          family_id: input.familyId ?? input.family_id,
          hen_id: input.henId ?? input.hen_id,
          egg_weight: input.eggWeight ?? input.egg_weight,
          shape: input.shape,
          shell_quality: input.shellQuality ?? input.shell_quality,
          selected_flag: input.selectedFlag ?? input.selected_flag ?? 'N',
          status: input.status ?? 'COLLECTED'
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

  async delete(eggId: string): Promise<void> {
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.execute(`DELETE FROM hatching_egg WHERE egg_id = :egg_id`, { egg_id: eggId });
      await connection.commit();
    } finally {
      await connection.close();
    }
  }

  async create(input: Record<string, any>, createdBy?: number): Promise<string> {
    const connection = await getDatabasePool().getConnection();
    try {
      const eggId = input.eggId ?? input.egg_id ?? `EGG-${Date.now()}`;
      await connection.execute(
        `INSERT INTO hatching_egg (egg_id, family_id, hen_id, collection_date, egg_weight, shape, shell_quality, selected_flag, storage_date, set_date, incubator, batch_id, status, created_by)
         VALUES (:egg_id, :family_id, :hen_id, TO_DATE(:collection_date,'YYYY-MM-DD'), :egg_weight, :shape, :shell_quality, :selected_flag, TO_DATE(:storage_date,'YYYY-MM-DD'), TO_DATE(:set_date,'YYYY-MM-DD'), :incubator, :batch_id, :status, :created_by)`,
        {
          egg_id: eggId,
          family_id: input.familyId ?? input.family_id,
          hen_id: input.henId ?? input.hen_id,
          collection_date: input.collectionDate,
          egg_weight: input.eggWeight ?? input.egg_weight,
          shape: input.shape,
          shell_quality: input.shellQuality ?? input.shell_quality,
          selected_flag: input.selectedFlag ?? input.selected_flag ?? 'N',
          storage_date: input.storageDate,
          set_date: input.setDate,
          incubator: input.incubator,
          batch_id: input.batchId,
          status: input.status ?? 'COLLECTED',
          created_by: createdBy
        }
      );
      await connection.commit();
      return eggId;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      await connection.close();
    }
  }
}
