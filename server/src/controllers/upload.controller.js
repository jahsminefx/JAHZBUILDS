import { CloudinaryService } from '../services/cloudinary.service.js';
import { MediaService, MediaValidationError, getActiveMediaProvider } from '../services/media.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export class UploadController {
  /**
   * Admin: Upload base64 image via active server media provider (Cloudflare R2, Cloudflare Images, Cloudinary, or Local Disk)
   */
  static async uploadMedia(req, res, next) {
    try {
      const { image, filename = 'upload.png', folder = 'jahzbuilds/projects' } = req.body;
      const result = await MediaService.uploadBase64({ image, filename, folder });
      return successResponse(res, result, 'File uploaded successfully', 201);
    } catch (error) {
      if (error instanceof MediaValidationError) {
        return errorResponse(res, error.message, 400, 'INVALID_MEDIA');
      }
      next(error);
    }
  }

  /**
   * Backwards-compatible alias for /api/uploads/local
   */
  static async uploadLocal(req, res, next) {
    return UploadController.uploadMedia(req, res, next);
  }

  /**
   * Admin: Determine client upload strategy (direct Cloudinary signature vs server-routed Cloudflare R2/local upload)
   */
  static async getSignature(req, res, next) {
    try {
      const folder = req.body.folder || 'jahzbuilds/projects';
      const provider = getActiveMediaProvider();

      if (provider === 'cloudinary') {
        const signatureData = CloudinaryService.generateUploadSignature(folder);
        return successResponse(
          res,
          {
            provider: 'cloudinary',
            useServerUpload: false,
            ...signatureData
          },
          'Upload signature generated'
        );
      }

      return successResponse(
        res,
        {
          provider,
          useServerUpload: true,
          folder
        },
        `Upload routed via server (${provider})`
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: Delete uploaded asset by publicId (supports query param `?publicId=...` and wildcard path param)
   */
  static async deleteAsset(req, res, next) {
    try {
      const publicId = req.query.publicId || req.params.publicId || req.params[0];
      if (!publicId) {
        return errorResponse(res, 'Asset publicId is required', 400, 'BAD_REQUEST');
      }

      const result = await MediaService.deleteAsset(String(publicId));
      return successResponse(res, result || { result: 'ok' }, 'Asset deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}
