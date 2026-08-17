import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import {
  uploadImage,
  uploadBase64Image,
  deleteImage,
  getSignedUploadParams,
  getOptimizedUrl,
  getThumbnailUrl,
  UPLOAD_FOLDERS,
  UploadFolder,
  CloudinaryUploadResult
} from '../utils/cloudinary';
import { authenticate } from '../middleware/auth.middleware';
import UserProfile from '../models/UserProfile.model';
import { logger } from '../utils/logger';

const router = Router();

// Configure multer for memory storage (we'll stream to Cloudinary)
// SECURITY: Validates both MIME type AND file extension to prevent MIME spoofing.
const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
    files: 5 // Max 5 files at once
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const validMime = ALLOWED_IMAGE_MIMES.includes(file.mimetype);
    const validExt = ALLOWED_IMAGE_EXTS.includes(ext);
    if (!validMime || !validExt) {
      return cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'));
    }
    cb(null, true);
  }
});

/**
 * @route POST /api/v1/upload/image
 * @desc Upload a single image
 * @access Private
 */
router.post('/image', authenticate, upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file provided'
      });
    }

    const folder = (req.body.folder as UploadFolder) || UPLOAD_FOLDERS.MISC;
    // Sanitize user-supplied publicId — strip anything not alphanumeric, dash, underscore, slash
    const rawPublicId = req.body.publicId as string | undefined;
    const publicId = rawPublicId
      ? rawPublicId.replace(/[^a-zA-Z0-9_\-\/]/g, '').slice(0, 200)
      : undefined;

    // Validate folder
    const validFolders = Object.values(UPLOAD_FOLDERS);
    if (!validFolders.includes(folder)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid upload folder'
      });
    }

    const result = await uploadImage(req.file.buffer, {
      folder,
      publicId,
      maxFileSize: 10 * 1024 * 1024
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error
      });
    }

    res.json({
      success: true,
      data: {
        url: result.secureUrl,
        publicId: result.publicId,
        width: result.width,
        height: result.height,
        format: result.format,
        size: result.bytes,
        thumbnail: result.publicId ? getThumbnailUrl(result.publicId) : null
      }
    });
  } catch (error) {
    logger.error('Image upload error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to upload image'
    });
  }
});

/**
 * @route POST /api/v1/upload/profile-image
 * @desc Upload user profile image
 * @access Private
 */
router.post('/profile-image', authenticate, upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file provided'
      });
    }

    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated'
      });
    }

    const result = await uploadImage(req.file.buffer, {
      folder: UPLOAD_FOLDERS.PROFILE_IMAGES,
      publicId: `user_${userId}`,
      transformation: [
        { width: 400, height: 400, crop: 'fill', gravity: 'face' },
        { quality: 'auto:good' },
        { fetch_format: 'auto' }
      ],
      maxFileSize: 5 * 1024 * 1024
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error
      });
    }

    // Save url to user profile in database
    try {
      await UserProfile.update(
        { avatarUrl: result.secureUrl },
        { where: { userId } }
      );
    } catch (dbErr) {
      console.warn('Could not update avatarUrl in DB (profile may not exist yet):', dbErr);
    }

    res.json({
      success: true,
      data: {
        url: result.secureUrl,
        publicId: result.publicId,
        thumbnail: result.publicId ? getThumbnailUrl(result.publicId, 100) : null
      }
    });
  } catch (error) {
    console.error('Profile image upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload profile image'
    });
  }
});

/**
 * @route POST /api/v1/upload/base64
 * @desc Upload image from base64 string
 * @access Private
 */
router.post('/base64', authenticate, async (req: Request, res: Response) => {
  try {
    const { image, folder, publicId } = req.body;

    if (!image) {
      return res.status(400).json({
        success: false,
        error: 'No base64 image data provided'
      });
    }

    const uploadFolder = (folder as UploadFolder) || UPLOAD_FOLDERS.MISC;

    const result = await uploadBase64Image(image, {
      folder: uploadFolder,
      publicId,
      maxFileSize: 10 * 1024 * 1024
    });

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error
      });
    }

    res.json({
      success: true,
      data: {
        url: result.secureUrl,
        publicId: result.publicId,
        width: result.width,
        height: result.height
      }
    });
  } catch (error) {
    console.error('Base64 upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload image'
    });
  }
});

/**
 * @route POST /api/v1/upload/multiple
 * @desc Upload multiple images (max 5)
 * @access Private
 */
router.post('/multiple', authenticate, upload.array('images', 5), async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    
    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No images provided'
      });
    }

    const folder = (req.body.folder as UploadFolder) || UPLOAD_FOLDERS.MISC;

    const uploadPromises = files.map((file, index) =>
      uploadImage(file.buffer, {
        folder,
        publicId: req.body.publicIdPrefix ? `${req.body.publicIdPrefix}_${index}` : undefined
      })
    );

    const results = await Promise.all(uploadPromises);

    const successful = results.filter((r: CloudinaryUploadResult) => r.success);
    const failed = results.filter((r: CloudinaryUploadResult) => !r.success);

    res.json({
      success: true,
      data: {
        uploaded: successful.map((r: CloudinaryUploadResult) => ({
          url: r.secureUrl,
          publicId: r.publicId,
          thumbnail: r.publicId ? getThumbnailUrl(r.publicId) : null
        })),
        failed: failed.length,
        total: files.length
      }
    });
  } catch (error) {
    console.error('Multiple upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload images'
    });
  }
});

/**
 * @route DELETE /api/v1/upload/image/:publicId
 * @desc Delete an image
 * @access Private
 */
router.delete('/image/:publicId(*)', authenticate, async (req: Request, res: Response) => {
  try {
    const { publicId } = req.params;
    const user = (req as any).user;
    const userId = user?.userId || user?.id;
    const adminRoles = ['admin', 'super_admin', 'platform_admin', 'developer'];

    if (!publicId) {
      return res.status(400).json({
        success: false,
        error: 'No public ID provided'
      });
    }

    // Ownership check: non-admins can only delete their own images
    if (!adminRoles.includes(user?.role)) {
      // User images must contain their userId in the path
      if (!publicId.includes(userId)) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to delete this image'
        });
      }
    }

    const result = await deleteImage(publicId);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.error
      });
    }

    res.json({
      success: true,
      message: 'Image deleted successfully'
    });
  } catch (error) {
    logger.error('Image delete error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to delete image'
    });
  }
});

/**
 * @route GET /api/v1/upload/signed-params
 * @desc Get signed upload parameters for direct frontend upload
 * @access Private
 */
router.get('/signed-params', authenticate, (req: Request, res: Response) => {
  try {
    const folder = (req.query.folder as UploadFolder) || UPLOAD_FOLDERS.MISC;
    const publicId = req.query.publicId as string | undefined;

    const params = getSignedUploadParams(folder, publicId);

    res.json({
      success: true,
      data: params
    });
  } catch (error) {
    console.error('Signed params error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate upload parameters'
    });
  }
});

/**
 * @route GET /api/v1/upload/folders
 * @desc Get available upload folders
 * @access Private
 */
router.get('/folders', authenticate, (req: Request, res: Response) => {
  res.json({
    success: true,
    data: UPLOAD_FOLDERS
  });
});

/**
 * @route POST /api/v1/upload/optimize-url
 * @desc Get optimized URL for existing image
 * @access Public
 */
router.post('/optimize-url', authenticate, (req: Request, res: Response) => {
  try {
    const { publicId, width, height, crop, quality, format } = req.body;

    if (!publicId) {
      return res.status(400).json({
        success: false,
        error: 'No public ID provided'
      });
    }

    const optimizedUrl = getOptimizedUrl(publicId, {
      width,
      height,
      crop,
      quality,
      format
    });

    res.json({
      success: true,
      data: {
        url: optimizedUrl,
        thumbnail: getThumbnailUrl(publicId)
      }
    });
  } catch (error) {
    logger.error('Optimize URL error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to generate optimized URL'
    });
  }
});

export default router;
