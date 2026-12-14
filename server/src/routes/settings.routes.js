import { Router } from 'express';
import { SettingsController } from '../controllers/settings.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRole } from '../middleware/authorize.js';

const router = Router();

// Public
router.get('/', SettingsController.getSettings);

// Admin
router.patch('/', authenticate, authorizeRole(['ADMIN']), SettingsController.updateSettings);

export default router;
