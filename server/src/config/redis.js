import { Redis } from 'ioredis';
import { env } from './env.js';

let redisClient = null;
let isRedisAvailable = false;

if (!env.REDIS_URL) {
  if (env.NODE_ENV === 'production') {
    console.log('ℹ️ Redis not configured (REDIS_URL empty); using direct async fallback for email dispatch.');
  }
} else {
  try {
    const isTls = env.REDIS_URL.startsWith('rediss://');

    redisClient = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      ...(isTls ? { tls: {} } : {}),
      retryStrategy(times) {
        if (times > 5 && env.NODE_ENV === 'development') {
          console.warn('⚠️ Redis not reachable after 5 retries. Running in graceful offline mode.');
          return null; // Stop reconnecting in dev to avoid log spam
        }
        return Math.min(times * 200, 3000);
      }
    });

    redisClient.on('connect', () => {
      isRedisAvailable = true;
      console.log('✓ Redis connected successfully');
    });

    redisClient.on('ready', () => {
      isRedisAvailable = true;
    });

    redisClient.on('error', (err) => {
      isRedisAvailable = false;
      if (env.NODE_ENV === 'production') {
        console.error('✗ Redis error in production:', err.message);
      }
    });

    redisClient.on('close', () => {
      isRedisAvailable = false;
    });

    redisClient.on('end', () => {
      isRedisAvailable = false;
    });
  } catch (error) {
    console.warn('⚠️ Failed to initialize Redis client:', error.message);
  }
}

export async function closeRedis() {
  if (!redisClient) return;
  try {
    await redisClient.quit();
  } catch {
    redisClient.disconnect();
  } finally {
    isRedisAvailable = false;
  }
}

export { redisClient, isRedisAvailable };
