import app from './app.js';
import { env, validateEnv } from './config/env.js';
import { connectPrisma, prisma } from './config/prisma.js';
import { closeRedis } from './config/redis.js';
import { emailQueue } from './jobs/email.queue.js';
import { createEmailWorker } from './jobs/email.worker.js';

async function startServer() {
  console.log('--- Starting JahzBuilds API Server ---');

  // Fail fast if required production secrets are missing or insecure
  validateEnv();

  // Connect to Database
  const dbConnected = await connectPrisma();
  if (!dbConnected && env.NODE_ENV === 'production') {
    throw new Error('Production startup aborted: unable to connect to PostgreSQL.');
  }

  // Optionally start embedded BullMQ worker inside single web container
  let embeddedWorker = null;
  if (env.RUN_EMBEDDED_WORKER) {
    if (env.REDIS_URL) {
      embeddedWorker = createEmailWorker();
      if (embeddedWorker) {
        console.log('✓ Embedded BullMQ email worker started inside web process');
      }
    } else {
      console.log('ℹ️ RUN_EMBEDDED_WORKER=true skipped (no REDIS_URL configured; using direct async fallback).');
    }
  }

  const server = app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`✓ JahzBuilds server listening on http://0.0.0.0:${env.PORT}`);
    console.log(`  Environment: ${env.NODE_ENV}`);
    console.log(`  Client URL:  ${env.CLIENT_URL}`);
  });

  // Graceful Shutdown
  let isShuttingDown = false;
  const handleShutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    console.log(`\nReceived ${signal}. Shutting down gracefully...`);

    const forceTimer = setTimeout(() => {
      console.error('Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
    forceTimer.unref();

    server.close(async () => {
      console.log('HTTP server closed.');
      try {
        if (embeddedWorker) await embeddedWorker.close();
        if (emailQueue) await emailQueue.close();
        await closeRedis();
        await prisma.$disconnect();
        console.log('Database and Redis connections closed.');
        process.exit(0);
      } catch (err) {
        console.error('Error during shutdown cleanup:', err);
        process.exit(1);
      }
    });
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
