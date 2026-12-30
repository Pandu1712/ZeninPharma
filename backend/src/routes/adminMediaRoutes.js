import { Router } from 'express';
import multer from 'multer';
import { ROLES } from '../constants/roles.js';
import { requireAuth, requirePermissions, requireRoles } from '../middleware/authMiddleware.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { cloudinaryService } from '../services/cloudinaryService.js';
import { sendSuccess } from '../utils/apiResponse.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new AppError('Only image files are allowed', 400));
    }
    return cb(null, true);
  },
});

const router = Router();

router.use(
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRODUCT_MANAGER),
  requirePermissions('products:manage')
);

router.post('/upload', upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('Image file is required in "image" field', 400);
    }
    const result = await cloudinaryService.uploadImageBuffer(req.file.buffer, {
      folder: req.body?.folder || 'zenin-pharma/products',
    });
    return sendSuccess(res, { statusCode: 201, message: 'Image uploaded', data: result });
  } catch (err) {
    return next(err);
  }
});

router.delete('/', async (req, res, next) => {
  try {
    const publicId = req.body?.publicId || req.query.publicId;
    const result = await cloudinaryService.deleteImage(publicId);
    return sendSuccess(res, { message: 'Image deleted', data: result });
  } catch (err) {
    return next(err);
  }
});

export default router;
