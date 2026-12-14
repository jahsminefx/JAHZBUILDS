import { Worker } from 'bullmq';
import { redisClient } from '../config/redis.js';
import { EmailService } from '../services/email.service.js';

export function createEmailWorker() {
  if (!redisClient) {
    console.error('Cannot create BullMQ Worker: Redis client is not initialized.');
    return null;
  }

  const worker = new Worker('email-queue', async (job) => {
    console.log(`[Worker] Processing job ${job.id}: ${job.name}`);
    const { inquiry } = job.data;

    if (!inquiry) {
      throw new Error('Missing inquiry payload in email job');
    }

    // 1. Send alert to Admin
    await EmailService.sendAdminInquiryAlert(inquiry);
    
    // 2. Send confirmation to Prospect
    await EmailService.sendProspectConfirmation(inquiry);

    console.log(`[Worker] Successfully processed inquiry notification for: ${inquiry.email}`);
    return { delivered: true, inquiryId: inquiry.id };
  }, {
    connection: redisClient,
    concurrency: 5
  });

  worker.on('completed', (job) => {
    console.log(`✓ Job ${job.id} completed successfully`);
  });

  worker.on('failed', (job, err) => {
    console.error(`✗ Job ${job?.id} failed with error: ${err.message}`);
  });

  return worker;
}
