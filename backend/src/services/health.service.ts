import { getDatabasePool } from '../config/database.js';

export interface HealthStatus {
  api: 'up';
  database: 'up' | 'down';
  timestamp: string;
}

export async function getHealthStatus(): Promise<HealthStatus> {
  let database: HealthStatus['database'] = 'up';
  try {
    const connection = await getDatabasePool().getConnection();
    await connection.execute('SELECT 1 FROM dual');
    await connection.close();
  } catch {
    database = 'down';
  }
  return { api: 'up', database, timestamp: new Date().toISOString() };
}
