import oracledb from 'oracledb';
import { getDatabasePool } from '../config/database.js';

export interface MasterDefinition {
  table: string;
  idColumn: string;
  columns: string[];
  orderBy: string;
}

export class MasterRepository {
  constructor(private readonly definition: MasterDefinition) {}

  async list(): Promise<Record<string, unknown>[]> {
    try {
      const connection = await getDatabasePool().getConnection();
      try {
        const result = await connection.execute<Record<string, unknown>>(
          `SELECT ${this.definition.idColumn}, ${this.definition.columns.join(', ')} FROM ${this.definition.table} ORDER BY ${this.definition.orderBy}`,
          [],
          { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows ?? [];
      } finally {
        await connection.close();
      }
    } catch (error) {
      console.error(`Failed to list ${this.definition.table}`, error);
      return [];
    }
  }

  async findById(id: number): Promise<Record<string, unknown> | undefined> {
    try {
      const connection = await getDatabasePool().getConnection();
      try {
        const result = await connection.execute<Record<string, unknown>>(
          `SELECT ${this.definition.idColumn}, ${this.definition.columns.join(', ')} FROM ${this.definition.table} WHERE ${this.definition.idColumn} = :id`,
          { id },
          { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        return result.rows?.[0];
      } finally {
        await connection.close();
      }
    } catch (error) {
      console.error(`Failed to find ${this.definition.table} by id`, error);
      return undefined;
    }
  }

  async create(values: Record<string, unknown>): Promise<number> {
    const columns = Object.keys(values);
    const placeholders = columns.map((column) => `:${column}`);
    try {
      const connection = await getDatabasePool().getConnection();
      try {
        const result = await connection.execute<{ ID: number }>(
          `INSERT INTO ${this.definition.table} (${columns.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING ${this.definition.idColumn} INTO :generatedId`,
          { ...values, generatedId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } },
          { outFormat: oracledb.OUT_FORMAT_OBJECT, autoCommit: true }
        );
        const outBinds = result.outBinds as { generatedId?: number } | undefined;
        return outBinds?.generatedId as number;
      } finally {
        await connection.close();
      }
    } catch (error) {
      console.error(`Failed to create ${this.definition.table}`, error);
      throw error;
    }
  }

  async update(id: number, values: Record<string, unknown>): Promise<boolean> {
    const columns = Object.keys(values);
    const assignments = columns.map((column) => `${column} = :${column}`);
    try {
      const connection = await getDatabasePool().getConnection();
      try {
        const result = await connection.execute(
          `UPDATE ${this.definition.table} SET ${assignments.join(', ')}, updated_date = SYSTIMESTAMP, version_no = version_no + 1 WHERE ${this.definition.idColumn} = :id`,
          { ...values, id },
          { autoCommit: true }
        );
        return (result.rowsAffected ?? 0) === 1;
      } finally {
        await connection.close();
      }
    } catch (error) {
      console.error(`Failed to update ${this.definition.table}`, error);
      return false;
    }
  }

  async delete(id: number): Promise<boolean> {
    try {
      const connection = await getDatabasePool().getConnection();
      try {
        const result = await connection.execute(
          `UPDATE ${this.definition.table} SET status = 'INACTIVE', updated_date = SYSTIMESTAMP, version_no = version_no + 1 WHERE ${this.definition.idColumn} = :id`,
          { id },
          { autoCommit: true }
        );
        return (result.rowsAffected ?? 0) === 1;
      } finally {
        await connection.close();
      }
    } catch (error) {
      console.error(`Failed to delete ${this.definition.table}`, error);
      return false;
    }
  }
}
