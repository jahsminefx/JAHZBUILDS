import { Router } from 'express';
import { ServiceController } from '../controllers/service.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRole } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { serviceSchema } from '../validators/index.js';

const router = Router();

// Public
router.get('/', ServiceController.getPublicServices);

// Admin
router.get('/admin/all', authenticate, authorizeRole(['ADMIN']), ServiceController.getAdminServices);
router.post('/', authenticate, authorizeRole(['ADMIN']), validate(serviceSchema), ServiceController.createService);
router.patch('/:id', authenticate, authorizeRole(['ADMIN']), validate(serviceSchema.partial()), ServiceController.updateService);
router.delete('/:id', authenticate, authorizeRole(['ADMIN']), ServiceController.deleteService);

export default router;
