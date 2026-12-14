import { env, validateEnv } from './config/env.js';
import { createEmailWorker } from './jobs/email.worker.js';
import { connectPrisma, prisma } from './config/prisma.js';
import { closeRedis } from './config/redis.js';

console.log('--- Starting JahzBuilds Background Job Worker ---');

validateEnv();

if (!env.REDIS_URL) {
  console.error(
    'Failed to start worker: REDIS_URL is not set. Run `dokku redis:link jahzbuilds-redis jahzbuilds`, or scale worker=0 (or set RUN_EMBEDDED_WORKER=true) if running without Redis.'
  );
  process.exit(1);
}

// Connect Database
const dbConnected = await connectPrisma();
if (!dbConnected) {
  console.error('Failed to start worker: unable to connect to PostgreSQL.');
  process.exit(1);
}

// Start Worker
const worker = createEmailWorker();

if (!worker) {
  console.error('Failed to start worker: Redis client not initialized.');
  await closeRedis();
  await prisma.$disconnect();
  process.exit(1);
}

console.log('✓ BullMQ email-queue worker is active and listening for jobs');

// Graceful Shutdown
let isShuttingDown = false;
const shutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`Received ${signal}. Gracefully stopping worker...`);
  try {
    await worker.close();
    await closeRedis();
    await prisma.$disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error stopping worker:', err);
    process.exit(1);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
