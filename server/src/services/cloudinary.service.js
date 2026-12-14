import { cloudinary } from '../config/cloudinary.js';
import { env } from '../config/env.js';

export class CloudinaryService {
  /**
   * Generate signed parameters for secure client-side direct uploads
   */
  static generateUploadSignature(folder = 'jahzbuilds/projects') {
    if (!env.CLOUDINARY_API_SECRET || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_CLOUD_NAME) {
      // In dev without keys, provide dummy signature for mock testing
      const timestamp = Math.round(new Date().getTime() / 1000);
      return {
        timestamp,
        signature: 'mock_signature_dev',
        apiKey: 'mock_key',
        cloudName: 'demo',
        folder
      };
    }

    const timestamp = Math.round(new Date().getTime() / 1000);
    const paramsToSign = {
      timestamp,
      folder
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      env.CLOUDINARY_API_SECRET
    );

    return {
      timestamp,
      signature,
      apiKey: env.CLOUDINARY_API_KEY,
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      folder
    };
  }

  /**
   * Delete an asset from Cloudinary by its public ID
   */
  static async deleteAsset(publicId) {
    if (!publicId) return null;
    
    // Ignore mock sample IDs
    if (publicId.startsWith('sample_')) return null;

    if (!env.CLOUDINARY_API_SECRET || !env.CLOUDINARY_CLOUD_NAME) {
      console.warn(`[Cloudinary] Skipped deleting ${publicId} (no API credentials)`);
      return null;
    }

    try {
      const result = await cloudinary.uploader.destroy(publicId);
      return result;
    } catch (error) {
      console.error(`[Cloudinary] Failed to delete asset ${publicId}:`, error.message);
      return null;
    }
  }
}
