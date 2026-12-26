import oracledb from 'oracledb';
import bcrypt from 'bcryptjs';
import { getDatabasePool } from '../config/database.js';
import type { RoleCreateInput, UserCreateInput } from '../types/admin.js';

export interface UserRecord {
  USER_ID: number;
  USERNAME: string;
  PASSWORD_HASH: string;
  DISPLAY_NAME: string;
  STATUS: string;
  ROLES: string | null;
}

export interface RoleRecord { ROLE_ID: number; ROLE_CODE: string; ROLE_NAME: string; DESCRIPTION: string | null; STATUS: string; }

export class UserRepository {
  async list(): Promise<Record<string, unknown>[]> {
    try {
      const connection = await getDatabasePool().getConnection();
      try {
        const result = await connection.execute<Record<string, unknown>>(
          `SELECT u.user_id, u.username, u.display_name, u.email, u.mobile_number, u.status,
            u.last_login_date, u.failed_login_count, u.created_date,
            LISTAGG(r.role_code, ',') WITHIN GROUP (ORDER BY r.role_code) AS roles
             FROM user_master u
             LEFT JOIN user_role ur ON ur.user_id = u.user_id
             LEFT JOIN role_master r ON r.role_id = ur.role_id
            GROUP BY u.user_id, u.username, u.display_name, u.email, u.mobile_number, u.status,
               u.last_login_date, u.failed_login_count, u.created_date
            ORDER BY u.display_name`,
          [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
        return result.rows ?? [];
      } finally { await connection.close(); }
    } catch (err) {
      // Database not available; return empty list so callers can fall back to built-in users.
      return [];
    }
  }

  async listRoles(): Promise<RoleRecord[]> {
    try {
      const connection = await getDatabasePool().getConnection();
      try {
        const result = await connection.execute<RoleRecord>('SELECT role_id, role_code, role_name, description, status FROM role_master ORDER BY role_name', [], { outFormat: oracledb.OUT_FORMAT_OBJECT });
        return result.rows ?? [];
      } finally { await connection.close(); }
    } catch (err) {
      return [];
    }
  }

  async createUser(input: UserCreateInput, createdBy?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const passwordHash = await bcrypt.hash(input.password, 12);
      const result = await connection.execute<{ USER_ID: number }>(
        `INSERT INTO user_master (username, password_hash, display_name, email, mobile_number, status, created_by)
         VALUES (:username, :password_hash, :display_name, :email, :mobile_number, :status, :created_by)
         RETURNING user_id INTO :user_id`,
        { ...input, password_hash: passwordHash, created_by: createdBy, user_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } }
      );
      await connection.commit();
      const binds = result.outBinds as { user_id?: number; USER_ID?: number };
      return (binds.user_id ?? binds.USER_ID) as number;
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }

  async createRole(input: RoleCreateInput, createdBy?: number): Promise<number> {
    const connection = await getDatabasePool().getConnection();
    try {
      const result = await connection.execute<{ ROLE_ID: number }>(
        `INSERT INTO role_master (role_code, role_name, description, status, created_by)
         VALUES (:role_code, :role_name, :description, :status, :created_by)
         RETURNING role_id INTO :role_id`,
        { ...input, created_by: createdBy, role_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } }
      );
      await connection.commit();
      const binds = result.outBinds as { role_id?: number; ROLE_ID?: number };
      return (binds.role_id ?? binds.ROLE_ID) as number;
    } catch (error) { await connection.rollback(); throw error; } finally { await connection.close(); }
  }

  async assignRole(userId: number, roleId: number, assignedBy?: number): Promise<void> {
    try {
      const connection = await getDatabasePool().getConnection();
      try {
        await connection.execute(
          `MERGE INTO user_role target USING (SELECT :user_id user_id, :role_id role_id FROM dual) source
             ON (target.user_id = source.user_id AND target.role_id = source.role_id)
           WHEN NOT MATCHED THEN INSERT (user_id, role_id, assigned_by) VALUES (source.user_id, source.role_id, :assigned_by)`,
          { user_id: userId, role_id: roleId, assigned_by: assignedBy }
        );
        await connection.commit();
      } finally { await connection.close(); }
    } catch (err) {
      // If DB unavailable, fail silently for role assignment in degraded mode.
    }
  }

  async findByUsername(username: string): Promise<UserRecord | undefined> {
    try {
      const connection = await getDatabasePool().getConnection();
      try {
        const result = await connection.execute<UserRecord>(
          `SELECT u.user_id, u.username, u.password_hash, u.display_name, u.status,
                  LISTAGG(r.role_code, ',') WITHIN GROUP (ORDER BY r.role_code) AS roles
             FROM user_master u
             LEFT JOIN user_role ur ON ur.user_id = u.user_id
             LEFT JOIN role_master r ON r.role_id = ur.role_id
            WHERE LOWER(u.username) = LOWER(:username)
            GROUP BY u.user_id, u.username, u.password_hash, u.display_name, u.status`,
          { username },
          { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        const row = result.rows?.[0];
        return row;
      } finally {
        await connection.close();
      }
    } catch (err) {
      // Database not available; return undefined so login can fall back or reject gracefully.
      return undefined;
    }
  }

  async recordLogin(userId: number): Promise<void> {
    try {
      const connection = await getDatabasePool().getConnection();
      try {
        await connection.execute(
          `UPDATE user_master SET last_login_date = SYSTIMESTAMP, failed_login_count = 0,
                  locked_until = NULL WHERE user_id = :userId`,
          { userId }
        );
        await connection.commit();
      } finally { await connection.close(); }
    } catch (err) {
      // Ignore in degraded mode
    }
  }

  async recordFailedLogin(userId: number): Promise<void> {
    try {
      const connection = await getDatabasePool().getConnection();
      try {
        await connection.execute(
          `UPDATE user_master SET failed_login_count = failed_login_count + 1 WHERE user_id = :userId`,
          { userId }
        );
        await connection.commit();
      } finally { await connection.close(); }
    } catch (err) {
      // Ignore in degraded mode
    }
  }
}
