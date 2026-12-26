import type oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';

export abstract class Repository {
  protected async execute<T extends object = Record<string, unknown>>(
    sql: string,
    binds: oracledb.BindParameters = [],
    options: oracledb.ExecuteOptions = {}
  ): Promise<oracledb.Result<T>> {
    const connection = await getDatabasePool().getConnection();
    try {
      return await connection.execute<T>(sql, binds, options);
    } finally {
      await connection.close();
    }
  }
}
