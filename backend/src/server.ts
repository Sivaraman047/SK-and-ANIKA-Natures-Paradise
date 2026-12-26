import { app } from './app.js';
import { closeDatabase, initializeDatabase } from './config/database.js';
import { environment } from './config/environment.js';

const server = await (async () => {
  try {
    await initializeDatabase();
    console.log('Oracle connection pool initialized');
  } catch (error) {
    console.error('Oracle connection failed; API started in degraded mode', error);
  }
  return app.listen(environment.PORT, () => {
    console.log(`NKFMS API listening on port ${environment.PORT}`);
  });
})();

async function shutdown(signal: string): Promise<void> {
  console.log(`${signal} received; shutting down gracefully`);
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
