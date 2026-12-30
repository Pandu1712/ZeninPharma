import { v2 as cloudinary } from 'cloudinary';
import env from '../config/env.js';
import { AppError } from '../middleware/errorMiddleware.js';

export function createCloudinaryService(cfg = env.cloudinary, sdk = cloudinary) {
  function assertConfigured() {
    if (!cfg.cloudName || !cfg.apiKey || !cfg.apiSecret) {
      throw new AppError(
        'Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured',
        503
      );
    }
    sdk.config({
      cloud_name: cfg.cloudName,
      api_key: cfg.apiKey,
      api_secret: cfg.apiSecret,
      secure: true,
    });
  }

  return {
    isConfigured() {
      return Boolean(cfg.cloudName && cfg.apiKey && cfg.apiSecret);
    },

    async uploadImageBuffer(buffer, { folder = 'zenin-pharma/products', publicId = null } = {}) {
      assertConfigured();
      if (!buffer || buffer.length === 0) {
        throw new AppError('Image file buffer is required', 400);
      }

      return new Promise((resolve, reject) => {
        const stream = sdk.uploader.upload_stream(
          {
            folder,
            ...(publicId && { public_id: publicId }),
            resource_type: 'image',
            transformation: [{ quality: 'auto', fetch_format: 'auto' }],
          },
          (err, result) => {
            if (err) return reject(new AppError(`Cloudinary upload failed: ${err.message}`, 502));
            return resolve({
              url: result.secure_url,
              publicId: result.public_id,
              width: result.width,
              height: result.height,
            });
          }
        );
        stream.end(buffer);
      });
    },

    getTransformedUrl(publicId, { width = 800, height = 800, crop = 'limit' } = {}) {
      assertConfigured();
      return sdk.url(publicId, {
        secure: true,
        transformation: [
          { width, height, crop },
          { quality: 'auto', fetch_format: 'auto' },
        ],
      });
    },

    async deleteImage(publicId) {
      assertConfigured();
      if (!publicId) throw new AppError('publicId is required', 400);
      const res = await sdk.uploader.destroy(publicId);
      return { publicId, result: res.result };
    },
  };
}

export const cloudinaryService = createCloudinaryService();
