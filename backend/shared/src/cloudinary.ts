import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

// Configure Cloudinary - SECURELY LOADED FROM ENVIRONMENT VARIABLES
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true // Always use HTTPS
});

// Upload folder structure for organization
export const UPLOAD_FOLDERS = {
  PROFILE_IMAGES: 'careerpilot/profiles',
  TEACHER_IMAGES: 'careerpilot/teachers',
  COUNSELOR_IMAGES: 'careerpilot/counselors',
  COLLEGE_IMAGES: 'careerpilot/colleges',
  ACCOMMODATION_IMAGES: 'careerpilot/accommodations',
  DOCUMENTS: 'careerpilot/documents',
  MISC: 'careerpilot/misc'
} as const;

export type UploadFolder = typeof UPLOAD_FOLDERS[keyof typeof UPLOAD_FOLDERS];

export interface CloudinaryUploadResult {
  success: boolean;
  url?: string;
  secureUrl?: string;
  publicId?: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
  error?: string;
}

export interface UploadOptions {
  folder: UploadFolder;
  publicId?: string;
  transformation?: object[];
  resourceType?: 'image' | 'video' | 'raw' | 'auto';
  allowedFormats?: string[];
  maxFileSize?: number; // in bytes
}

/**
 * Validate file before upload
 */
function validateFile(
  buffer: Buffer,
  options: UploadOptions
): { valid: boolean; error?: string } {
  // Check file size (default max 10MB)
  const maxSize = options.maxFileSize || 10 * 1024 * 1024;
  if (buffer.length > maxSize) {
    return {
      valid: false,
      error: `File size exceeds maximum allowed size of ${Math.round(maxSize / 1024 / 1024)}MB`
    };
  }

  return { valid: true };
}

/**
 * Upload image buffer to Cloudinary
 * @param buffer - Image buffer
 * @param options - Upload options
 */
export async function uploadImage(
  buffer: Buffer,
  options: UploadOptions
): Promise<CloudinaryUploadResult> {
  try {
    // Validate file
    const validation = validateFile(buffer, options);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // Default transformation for images - optimize for web
    const defaultTransformation = [
      { quality: 'auto:good' },
      { fetch_format: 'auto' }
    ];

    return new Promise((resolve) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: options.folder,
          public_id: options.publicId,
          resource_type: options.resourceType || 'image',
          transformation: options.transformation || defaultTransformation,
          allowed_formats: options.allowedFormats || ['jpg', 'jpeg', 'png', 'gif', 'webp'],
          overwrite: true,
          invalidate: true
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error);
            resolve({
              success: false,
              error: error.message || 'Upload failed'
            });
          } else if (result) {
            resolve({
              success: true,
              url: result.url,
              secureUrl: result.secure_url,
              publicId: result.public_id,
              width: result.width,
              height: result.height,
              format: result.format,
              bytes: result.bytes
            });
          } else {
            resolve({
              success: false,
              error: 'Unknown upload error'
            });
          }
        }
      );

      // Convert buffer to stream and pipe to upload
      const readableStream = new Readable({
        read() {
          this.push(buffer);
          this.push(null);
        }
      });
      readableStream.pipe(uploadStream);
    });
  } catch (error) {
    console.error('Cloudinary upload exception:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed'
    };
  }
}

/**
 * Upload image from base64 string
 */
export async function uploadBase64Image(
  base64String: string,
  options: UploadOptions
): Promise<CloudinaryUploadResult> {
  try {
    // Remove data URL prefix if present
    const base64Data = base64String.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    
    return uploadImage(buffer, options);
  } catch (error) {
    console.error('Base64 upload error:', error);
    return {
      success: false,
      error: 'Invalid base64 image data'
    };
  }
}

/**
 * Upload image from URL
 */
export async function uploadFromUrl(
  imageUrl: string,
  options: UploadOptions
): Promise<CloudinaryUploadResult> {
  try {
    const result = await cloudinary.uploader.upload(imageUrl, {
      folder: options.folder,
      public_id: options.publicId,
      resource_type: options.resourceType || 'image',
      overwrite: true
    });

    return {
      success: true,
      url: result.url,
      secureUrl: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes
    };
  } catch (error) {
    console.error('URL upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload from URL failed'
    };
  }
}

/**
 * Delete image from Cloudinary
 */
export async function deleteImage(publicId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    
    if (result.result === 'ok') {
      return { success: true };
    } else {
      return { success: false, error: 'Image not found or already deleted' };
    }
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Delete failed'
    };
  }
}

/**
 * Generate optimized image URL with transformations
 */
export function getOptimizedUrl(
  publicId: string,
  options: {
    width?: number;
    height?: number;
    crop?: 'fill' | 'fit' | 'scale' | 'thumb';
    quality?: 'auto' | 'auto:low' | 'auto:good' | 'auto:best' | number;
    format?: 'auto' | 'webp' | 'jpg' | 'png';
  } = {}
): string {
  const transformation: any[] = [];

  if (options.width || options.height) {
    transformation.push({
      width: options.width,
      height: options.height,
      crop: options.crop || 'fill'
    });
  }

  transformation.push({ quality: options.quality || 'auto:good' });
  transformation.push({ fetch_format: options.format || 'auto' });

  return cloudinary.url(publicId, {
    secure: true,
    transformation
  });
}

/**
 * Generate thumbnail URL
 */
export function getThumbnailUrl(publicId: string, size: number = 150): string {
  return getOptimizedUrl(publicId, {
    width: size,
    height: size,
    crop: 'thumb',
    quality: 'auto:good'
  });
}

/**
 * Get signed upload URL for direct frontend uploads (more secure)
 * This allows frontend to upload directly to Cloudinary without exposing API secret
 */
export function getSignedUploadParams(
  folder: UploadFolder,
  publicId?: string
): {
  timestamp: number;
  signature: string;
  apiKey: string;
  cloudName: string;
  folder: string;
  publicId?: string;
} {
  const timestamp = Math.round(new Date().getTime() / 1000);
  
  const params: Record<string, any> = {
    timestamp,
    folder
  };
  
  if (publicId) {
    params.public_id = publicId;
  }

  const signature = cloudinary.utils.api_sign_request(
    params,
    process.env.CLOUDINARY_API_SECRET!
  );

  return {
    timestamp,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    folder,
    publicId
  };
}

export default cloudinary;
