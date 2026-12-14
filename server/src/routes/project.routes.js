import { Router } from 'express';
import { ProjectController } from '../controllers/project.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRole } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { projectSchema } from '../validators/index.js';

const router = Router();

// Public Routes
router.get('/', ProjectController.getPublicProjects);
router.get('/featured', ProjectController.getFeaturedProjects);
router.get('/:slug', ProjectController.getProjectBySlug);

// Admin Routes (Auth + Role ADMIN)
router.get('/admin/all', authenticate, authorizeRole(['ADMIN']), ProjectController.getAdminProjects);
router.get('/admin/:id', authenticate, authorizeRole(['ADMIN']), ProjectController.getAdminProjectById);
router.post('/', authenticate, authorizeRole(['ADMIN']), validate(projectSchema), ProjectController.createProject);
router.patch('/:id', authenticate, authorizeRole(['ADMIN']), validate(projectSchema.partial()), ProjectController.updateProject);
router.delete('/:id', authenticate, authorizeRole(['ADMIN']), ProjectController.deleteProject);

export default router;
