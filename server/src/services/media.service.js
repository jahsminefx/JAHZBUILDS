import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { env } from '../config/env.js';
import { cloudinary } from '../config/cloudinary.js';
import { CloudinaryService } from './cloudinary.service.js';

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB decoded binary limit

const ALLOWED_MIME_EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif'
};

const EXT_TO_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif'
};

export class MediaValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'MediaValidationError';
    this.statusCode = 400;
  }
}

let s3ClientInstance = null;

function isR2Configured() {
  return Boolean(
    env.R2_ACCOUNT_ID &&
    env.R2_ACCESS_KEY_ID &&
    env.R2_SECRET_ACCESS_KEY &&
    env.R2_BUCKET_NAME &&
    env.R2_PUBLIC_URL
  );
}

function isCloudflareImagesConfigured() {
  return Boolean(env.CLOUDFLARE_ACCOUNT_ID && env.CLOUDFLARE_IMAGES_API_TOKEN);
}

function isCloudinaryConfigured() {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
    env.CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET
  );
}

function getR2Client() {
  if (!isR2Configured()) {
    throw new Error('Cloudflare R2 is not fully configured (missing R2_* environment variables).');
  }

  if (!s3ClientInstance) {
    s3ClientInstance = new S3Client({
      region: 'auto',
      endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      forcePathStyle: true,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY
      }
    });
  }

  return s3ClientInstance;
}

/**
 * Determine active media storage provider.
 * Honors MEDIA_PROVIDER override when set, otherwise auto-detects in order:
 * Cloudflare R2 -> Cloudflare Images -> Cloudinary -> Local Disk.
 */
export function getActiveMediaProvider() {
  const validProviders = new Set(['r2', 'cloudflare_images', 'cloudinary', 'local']);
  if (env.MEDIA_PROVIDER && validProviders.has(env.MEDIA_PROVIDER)) {
    return env.MEDIA_PROVIDER;
  }

  if (isR2Configured()) return 'r2';
  if (isCloudflareImagesConfigured()) return 'cloudflare_images';
  if (isCloudinaryConfigured()) return 'cloudinary';
  return 'local';
}

function sanitizeFolder(folder = 'jahzbuilds/projects') {
  const cleaned = String(folder)
    .replace(/\.\./g, '')
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .replace(/\/+/g, '/')
    .replace(/^\/+|\/+$/g, '');

  return cleaned || 'jahzbuilds/projects';
}

function sanitizeBaseFilename(filename = 'upload.png') {
  const rawBase = path.basename(String(filename));
  const ext = path.extname(rawBase);
  const nameWithoutExt = ext ? rawBase.slice(0, -ext.length) : rawBase;
  const cleaned = nameWithoutExt
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);

  return cleaned || 'image';
}

function parseAndValidateImage({ image, filename = 'upload.png' }) {
  if (!image || typeof image !== 'string') {
    throw new MediaValidationError('No image data provided');
  }

  const dataUriMatch = image.match(/^data:([^;,]+)(?:;[^,]*)?;base64,(.+)$/s);
  let mimeType;
  let base64Payload;

  if (dataUriMatch) {
    mimeType = dataUriMatch[1].trim().toLowerCase();
    base64Payload = dataUriMatch[2].replace(/\s+/g, '');
  } else {
    const ext = path.extname(String(filename)).toLowerCase();
    mimeType = EXT_TO_MIME[ext];
    base64Payload = image.replace(/\s+/g, '');
    if (!mimeType) {
      throw new MediaValidationError('Invalid image payload: include a valid image data URI (JPEG, PNG, WebP, GIF, or AVIF).');
    }
  }

  const ext = ALLOWED_MIME_EXTENSIONS[mimeType];
  if (!ext) {
    throw new MediaValidationError(
      `Unsupported image format (${mimeType}). Allowed formats: JPEG, PNG, WebP, GIF, and AVIF.`
    );
  }

  const normalizedMime = mimeType === 'image/jpg' ? 'image/jpeg' : mimeType;

  if (!base64Payload) {
    throw new MediaValidationError('Uploaded image data is empty');
  }

  const buffer = Buffer.from(base64Payload, 'base64');
  if (!buffer || buffer.length === 0) {
    throw new MediaValidationError('Uploaded image decoded to an empty buffer');
  }

  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new MediaValidationError('Image exceeds maximum allowed size of 15 MB');
  }

  return {
    buffer,
    mimeType: normalizedMime,
    ext,
    base64Payload
  };
}

export class MediaService {
  /**
   * Upload a validated base64 image to the active provider (R2, Cloudflare Images, Cloudinary, or Local Disk).
   */
  static async uploadBase64({ image, filename = 'upload.png', folder = 'jahzbuilds/projects' }) {
    const { buffer, mimeType, ext, base64Payload } = parseAndValidateImage({ image, filename });
    const safeFolder = sanitizeFolder(folder);
    const safeBase = sanitizeBaseFilename(filename);
    const suffix = crypto.randomBytes(4).toString('hex');
    const uniqueFilename = `${Date.now()}-${suffix}-${safeBase}${ext}`;
    const provider = getActiveMediaProvider();

    if (provider === 'r2') {
      const client = getR2Client();
      const key = `${safeFolder}/${uniqueFilename}`;

      await client.send(
        new PutObjectCommand({
          Bucket: env.R2_BUCKET_NAME,
          Key: key,
          Body: buffer,
          ContentType: mimeType,
          CacheControl: 'public, max-age=31536000, immutable'
        })
      );

      return {
        url: `${env.R2_PUBLIC_URL}/${key}`,
        publicId: `r2:${key}`,
        provider: 'r2'
      };
    }

    if (provider === 'cloudflare_images') {
      if (!isCloudflareImagesConfigured()) {
        throw new Error('Cloudflare Images is not configured (missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_IMAGES_API_TOKEN).');
      }

      const formData = new FormData();
      formData.append('file', new Blob([buffer], { type: mimeType }), uniqueFilename);
      formData.append('metadata', JSON.stringify({ folder: safeFolder }));

      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/images/v1`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.CLOUDFLARE_IMAGES_API_TOKEN}`
          },
          body: formData
        }
      );

      const result = await response.json();
      if (!response.ok || !result.success || !result.result?.id) {
        const msg = result?.errors?.[0]?.message || `HTTP ${response.status}`;
        throw new Error(`Cloudflare Images upload failed: ${msg}`);
      }

      const variants = result.result.variants || [];
      const variantSuffix = `/${env.CLOUDFLARE_IMAGES_VARIANT}`;
      const matchedUrl = variants.find((v) => v.endsWith(variantSuffix)) || variants[0];

      if (!matchedUrl) {
        throw new Error('Cloudflare Images upload succeeded but no delivery variant URL was returned.');
      }

      return {
        url: matchedUrl,
        publicId: `cfimg:${result.result.id}`,
        provider: 'cloudflare_images'
      };
    }

    if (provider === 'cloudinary') {
      if (!isCloudinaryConfigured()) {
        throw new Error('Cloudinary is not configured (missing CLOUDINARY_* environment variables).');
      }

      const result = await cloudinary.uploader.upload(
        `data:${mimeType};base64,${base64Payload}`,
        { folder: safeFolder }
      );

      return {
        url: result.secure_url,
        publicId: result.public_id,
        provider: 'cloudinary'
      };
    }

    // Default / Local Disk Storage (supports persistent volume mount via UPLOADS_DIR)
    await fs.mkdir(env.UPLOADS_DIR, { recursive: true });
    const filePath = path.join(env.UPLOADS_DIR, uniqueFilename);
    await fs.writeFile(filePath, buffer);

    return {
      url: `/uploads/${uniqueFilename}`,
      publicId: `local_${uniqueFilename}`,
      provider: 'local'
    };
  }

  /**
   * Delete an uploaded asset by provider-prefixed or Cloudinary publicId.
   */
  static async deleteAsset(publicId) {
    if (!publicId || typeof publicId !== 'string') return null;

    const trimmed = publicId.trim();
    if (!trimmed || trimmed.startsWith('sample_')) {
      return null;
    }

    if (trimmed.startsWith('r2:')) {
      const key = trimmed.slice(3);
      if (!key) return null;
      if (!isR2Configured()) {
        console.warn(`[MediaService] Skipped deleting R2 object "${key}" (R2 credentials not configured).`);
        return null;
      }

      try {
        const client = getR2Client();
        await client.send(
          new DeleteObjectCommand({
            Bucket: env.R2_BUCKET_NAME,
            Key: key
          })
        );
        return { result: 'ok', provider: 'r2' };
      } catch (err) {
        console.error(`[MediaService] Failed to delete R2 object "${key}":`, err.message);
        return null;
      }
    }

    if (trimmed.startsWith('cfimg:')) {
      const imageId = trimmed.slice(6);
      if (!imageId) return null;
      if (!isCloudflareImagesConfigured()) {
        console.warn(`[MediaService] Skipped deleting Cloudflare Image "${imageId}" (credentials not configured).`);
        return null;
      }

      try {
        const response = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/images/v1/${encodeURIComponent(imageId)}`,
          {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${env.CLOUDFLARE_IMAGES_API_TOKEN}`
            }
          }
        );
        return { result: response.ok ? 'ok' : 'error', provider: 'cloudflare_images' };
      } catch (err) {
        console.error(`[MediaService] Failed to delete Cloudflare Image "${imageId}":`, err.message);
        return null;
      }
    }

    if (trimmed.startsWith('local_')) {
      const safeName = path.basename(trimmed.slice(6));
      if (!safeName || safeName === '.' || safeName === '..') {
        return null;
      }
      const filePath = path.join(env.UPLOADS_DIR, safeName);
      try {
        await fs.unlink(filePath);
      } catch (err) {
        if (err.code !== 'ENOENT') {
          console.error(`[MediaService] Failed to remove local file "${safeName}":`, err.message);
        }
      }
      return { result: 'ok', provider: 'local' };
    }

    return CloudinaryService.deleteAsset(trimmed);
  }
}
