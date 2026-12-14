import { Router } from 'express';
import { UploadController } from '../controllers/upload.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorizeRole } from '../middleware/authorize.js';

const router = Router();

router.post('/signature', authenticate, authorizeRole(['ADMIN']), UploadController.getSignature);
router.post('/media', authenticate, authorizeRole(['ADMIN']), UploadController.uploadMedia);
router.post('/local', authenticate, authorizeRole(['ADMIN']), UploadController.uploadMedia);
router.delete('/', authenticate, authorizeRole(['ADMIN']), UploadController.deleteAsset);
router.delete('/:publicId(*)', authenticate, authorizeRole(['ADMIN']), UploadController.deleteAsset);

export default router;
