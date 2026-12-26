import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';

export class PedigreeRepository {
  async list(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT * FROM pedigree_record ORDER BY created_date DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return result.rows ?? [];
    } finally {
      await connection.close();
    }
  }

  async create(input: Record<string, any>, createdBy?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<{ PEDIGREE_ID: number }>(
        `INSERT INTO pedigree_record (bird_id, father_id, mother_id, family_id, generation, source, parentage_documentation, pedigree_status, created_by)
         VALUES (:bird_id, :father_id, :mother_id, :family_id, :generation, :source, :parentage_documentation, :pedigree_status, :created_by)
         RETURNING pedigree_id INTO :pedigree_id`,
        {
          ...input,
          pedigree_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
          created_by: createdBy
        }
      );
      await connection.commit();
      const binds = result.outBinds as { pedigree_id?: number; PEDIGREE_ID?: number };
      return (binds.pedigree_id ?? binds.PEDIGREE_ID) as number;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      await connection.close();
    }
  }
}
