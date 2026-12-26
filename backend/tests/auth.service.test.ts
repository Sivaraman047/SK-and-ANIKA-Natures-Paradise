import { describe, expect, it } from 'vitest';

process.env.JWT_SECRET = 'abcdefghijklmnopqrstuvwxyz123456';
process.env.ORACLE_USER = 'system';
process.env.ORACLE_PASSWORD = 'secret';
process.env.ORACLE_CONNECT_STRING = 'localhost/XEPDB1';

import { login } from '../src/services/auth.service.js';

describe('auth service', () => {
  it('accepts the built-in SKFMS users even when no database user record exists', async () => {
    const result = await login('Siva', 'Siva@123');

    expect(result.user.displayName).toBe('Siva');
    expect(result.user.roles).toEqual(['FARM_MANAGER']);
  });
});
