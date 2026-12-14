import { Queue } from 'bullmq';
import { redisClient, isRedisAvailable } from '../config/redis.js';
import { EmailService } from '../services/email.service.js';

let emailQueue = null;

if (redisClient) {
  try {
    emailQueue = new Queue('email-queue', {
      connection: redisClient,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000
        },
        removeOnComplete: 100, // Keep last 100 completed jobs
        removeOnFail: 500      // Keep last 500 failed jobs for audit
      }
    });
  } catch (error) {
    console.warn('⚠️ BullMQ Queue initialization skipped:', error.message);
  }
}

/**
 * Enqueue inquiry notification jobs to background worker
 */
export async function enqueueInquiryEmails(inquiry) {
  if (emailQueue && isRedisAvailable) {
    try {
      await emailQueue.add('send-inquiry-notification', { inquiry });
      console.log(`✓ Enqueued email job for inquiry ${inquiry.id}`);
      return;
    } catch (err) {
      console.warn('⚠️ Failed to enqueue via BullMQ, falling back to direct delivery:', err.message);
    }
  }

  // Graceful Fallback if Redis is unavailable in local dev:
  // Execute asynchronously in background without blocking response
  setImmediate(async () => {
    try {
      await EmailService.sendAdminInquiryAlert(inquiry);
      await EmailService.sendProspectConfirmation(inquiry);
      console.log(`✓ Direct email dispatched (dev fallback) for inquiry ${inquiry.id}`);
    } catch (e) {
      console.error(`✗ Dev fallback email failed:`, e.message);
    }
  });
}

export { emailQueue };
