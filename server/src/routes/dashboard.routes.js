import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRole } from '../middleware/authorize.js';

const router = Router();

router.get('/summary', authenticate, authorizeRole(['ADMIN']), DashboardController.getSummary);

export default router;
