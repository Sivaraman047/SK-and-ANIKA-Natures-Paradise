import oracledb from 'oracledb';
import { environment } from './environment.js';

let pool: oracledb.Pool | undefined;

export async function initializeDatabase(): Promise<void> {
  if (pool) return;
  pool = await oracledb.createPool({
    user: environment.ORACLE_USER,
    password: environment.ORACLE_PASSWORD,
    connectString: environment.ORACLE_CONNECT_STRING,
    poolMin: environment.ORACLE_POOL_MIN,
    poolMax: environment.ORACLE_POOL_MAX,
    poolIncrement: environment.ORACLE_POOL_INCREMENT,
    poolTimeout: 60,
    stmtCacheSize: 30
  });
}

export function getDatabasePool(): oracledb.Pool {
  if (!pool) throw new Error('Database pool has not been initialized');
  return pool;
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.close(10);
    pool = undefined;
  }
}
