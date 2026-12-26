import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';
import type { ActivityInput } from '../validators/activity.validators.js';

export class ActivityRepository {
  async list(): Promise<Record<string, unknown>[]> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<Record<string, unknown>>(
        `SELECT a.*, b.batch_number, s.shed_code, u.username AS operator_username
           FROM daily_activity a
           JOIN batch_master b ON b.batch_id = a.batch_id
           LEFT JOIN shed_master s ON s.shed_id = a.shed_id
           LEFT JOIN user_master u ON u.user_id = a.operator_user_id
          ORDER BY a.activity_date DESC, a.activity_id DESC`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
      return result.rows ?? [];
    } finally {
      await connection.close();
    }
  }

  async create(input: ActivityInput, createdBy?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<{ ACTIVITY_ID: number }>(
        `INSERT INTO daily_activity (activity_date, batch_id, shed_id, activity_type, description, operator_user_id, remarks, created_by)
         VALUES (TO_DATE(:activity_date, 'YYYY-MM-DD'), :batch_id, :shed_id, :activity_type, :description, :operator_user_id, :remarks, :created_by)
         RETURNING activity_id INTO :activity_id`,
        {
          ...input,
          operator_user_id: createdBy,
          created_by: createdBy,
          activity_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
        }
      );
      await connection.commit();
      const binds = result.outBinds as { activity_id?: number; ACTIVITY_ID?: number };
      return (binds.activity_id ?? binds.ACTIVITY_ID) as number;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      await connection.close();
    }
  }
}