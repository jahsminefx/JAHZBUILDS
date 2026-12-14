import { Router } from 'express';
import { TestimonialController } from '../controllers/testimonial.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRole } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { testimonialSchema } from '../validators/index.js';

const router = Router();

// Public
router.get('/', TestimonialController.getPublicTestimonials);

// Admin
router.get('/admin/all', authenticate, authorizeRole(['ADMIN']), TestimonialController.getAdminTestimonials);
router.post('/', authenticate, authorizeRole(['ADMIN']), validate(testimonialSchema), TestimonialController.createTestimonial);
router.patch('/:id', authenticate, authorizeRole(['ADMIN']), validate(testimonialSchema.partial()), TestimonialController.updateTestimonial);
router.delete('/:id', authenticate, authorizeRole(['ADMIN']), TestimonialController.deleteTestimonial);

export default router;
