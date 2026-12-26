import 'dotenv/config';
import bcrypt from 'bcryptjs';
import oracledb from 'oracledb';
import { getDatabasePool, initializeDatabase } from '../config/database.js';

const seedPassword = process.env.SEED_PASSWORD;
if (!seedPassword) throw new Error('SEED_PASSWORD is required to seed development users');

const users = [
  { username: 'admin', displayName: 'System Administrator', role: 'ADMIN' },
  { username: 'manager', displayName: 'Farm Manager', role: 'FARM_MANAGER' },
  { username: 'operator', displayName: 'Farm Operator', role: 'FARM_OPERATOR' },
  { username: 'accountant', displayName: 'Farm Accountant', role: 'ACCOUNTANT' }
];

await initializeDatabase();
const connection = await getDatabasePool().getConnection();
try {
  const passwordHash = await bcrypt.hash(seedPassword, 12);
  for (const user of users) {
    await connection.execute(
      `MERGE INTO user_master target USING (SELECT :matchUsername username FROM dual) source ON (target.username = source.username)
       WHEN MATCHED THEN UPDATE SET password_hash = :updateHash, display_name = :updateDisplayName, status = 'ACTIVE'
       WHEN NOT MATCHED THEN INSERT (username, password_hash, display_name, status) VALUES (:insertUsername, :insertHash, :insertDisplayName, 'ACTIVE')`,
      { matchUsername: user.username, updateHash: passwordHash, updateDisplayName: user.displayName, insertUsername: user.username, insertHash: passwordHash, insertDisplayName: user.displayName }
    );
    await connection.execute(
      `MERGE INTO user_role target USING (
         SELECT u.user_id, r.role_id FROM user_master u CROSS JOIN role_master r
          WHERE u.username = :username AND r.role_code = :role
       ) source ON (target.user_id = source.user_id AND target.role_id = source.role_id)
       WHEN NOT MATCHED THEN INSERT (user_id, role_id) VALUES (source.user_id, source.role_id)`,
      { username: user.username, role: user.role }
    );
  }
  await connection.commit();
  console.log(`Seeded ${users.length} development users`);
} finally {
  await connection.close();
  await (await import('../config/database.js')).closeDatabase();
}
