import { Router } from 'express';
import { InquiryController } from '../controllers/inquiry.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRole } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { inquirySchema, updateInquirySchema } from '../validators/index.js';
import { inquiryLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public: Submit enquiry with anti-spam rate limiting & validation
router.post('/', inquiryLimiter, validate(inquirySchema), InquiryController.submitInquiry);

// Admin: Manage leads
router.get('/', authenticate, authorizeRole(['ADMIN']), InquiryController.getInquiries);
router.get('/:id', authenticate, authorizeRole(['ADMIN']), InquiryController.getInquiryById);
router.patch('/:id', authenticate, authorizeRole(['ADMIN']), validate(updateInquirySchema), InquiryController.updateInquiry);
router.delete('/:id', authenticate, authorizeRole(['ADMIN']), InquiryController.deleteInquiry);

export default router;
