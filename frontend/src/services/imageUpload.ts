/**
 * Image Upload Service
 * Handles all image uploads to Cloudinary through the backend API
 * 
 * SECURITY: All uploads go through our backend API which handles Cloudinary credentials
 * Never expose Cloudinary API secret to frontend!
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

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

export interface UploadResult {
  success: boolean;
  data?: {
    url: string;
    publicId: string;
    thumbnail?: string;
    width?: number;
    height?: number;
  };
  error?: string;
}

export interface MultipleUploadResult {
  success: boolean;
  data?: {
    uploaded: Array<{
      url: string;
      publicId: string;
      thumbnail?: string;
    }>;
    failed: number;
    total: number;
  };
  error?: string;
}

/**
 * Get auth token from storage
 */
function getAuthToken(): string | null {
  return localStorage.getItem('authToken');
}

/**
 * Upload a single image file
 */
export async function uploadImage(
  file: File,
  folder: UploadFolder = UPLOAD_FOLDERS.MISC,
  publicId?: string
): Promise<UploadResult> {
  try {
    const token = getAuthToken();
    if (!token) {
      return { success: false, error: 'Not authenticated' };
    }

    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);
    if (publicId) {
      formData.append('publicId', publicId);
    }

    const response = await fetch(`${API_BASE_URL}/api/v1/upload/image`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || 'Upload failed'
      };
    }

    return {
      success: true,
      data: result.data
    };
  } catch (error) {
    console.error('Upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed'
    };
  }
}

/**
 * Upload profile image (optimized for profile photos)
 */
export async function uploadProfileImage(file: File): Promise<UploadResult> {
  try {
    const token = getAuthToken();
    if (!token) {
      return { success: false, error: 'Not authenticated' };
    }

    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(`${API_BASE_URL}/api/v1/upload/profile-image`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || 'Upload failed'
      };
    }

    return {
      success: true,
      data: result.data
    };
  } catch (error) {
    console.error('Profile image upload error:', error);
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
  base64Image: string,
  folder: UploadFolder = UPLOAD_FOLDERS.MISC,
  publicId?: string
): Promise<UploadResult> {
  try {
    const token = getAuthToken();
    if (!token) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await fetch(`${API_BASE_URL}/api/v1/upload/base64`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image: base64Image,
        folder,
        publicId
      })
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || 'Upload failed'
      };
    }

    return {
      success: true,
      data: result.data
    };
  } catch (error) {
    console.error('Base64 upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed'
    };
  }
}

/**
 * Upload multiple images (max 5 at once)
 */
export async function uploadMultipleImages(
  files: File[],
  folder: UploadFolder = UPLOAD_FOLDERS.MISC,
  publicIdPrefix?: string
): Promise<MultipleUploadResult> {
  try {
    const token = getAuthToken();
    if (!token) {
      return { success: false, error: 'Not authenticated' };
    }

    if (files.length > 5) {
      return { success: false, error: 'Maximum 5 files allowed at once' };
    }

    const formData = new FormData();
    files.forEach((file) => {
      formData.append('images', file);
    });
    formData.append('folder', folder);
    if (publicIdPrefix) {
      formData.append('publicIdPrefix', publicIdPrefix);
    }

    const response = await fetch(`${API_BASE_URL}/api/v1/upload/multiple`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || 'Upload failed'
      };
    }

    return {
      success: true,
      data: result.data
    };
  } catch (error) {
    console.error('Multiple upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed'
    };
  }
}

/**
 * Delete an image
 */
export async function deleteImage(publicId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const token = getAuthToken();
    if (!token) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await fetch(
      `${API_BASE_URL}/api/v1/upload/image/${encodeURIComponent(publicId)}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || 'Delete failed'
      };
    }

    return { success: true };
  } catch (error) {
    console.error('Delete error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Delete failed'
    };
  }
}

/**
 * Validate file before upload
 */
export function validateImageFile(
  file: File,
  options: {
    maxSizeMB?: number;
    allowedTypes?: string[];
  } = {}
): { valid: boolean; error?: string } {
  const {
    maxSizeMB = 10,
    allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  } = options;

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed: ${allowedTypes.map(t => t.split('/')[1]).join(', ')}`
    };
  }

  // Check file size
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: `File size exceeds ${maxSizeMB}MB limit`
    };
  }

  return { valid: true };
}

/**
 * Convert file to base64
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Create a preview URL for a file
 */
export function createPreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}

/**
 * Revoke a preview URL to free memory
 */
export function revokePreviewUrl(url: string): void {
  URL.revokeObjectURL(url);
}

const imageUploadService = {
  uploadImage,
  uploadProfileImage,
  uploadBase64Image,
  uploadMultipleImages,
  deleteImage,
  validateImageFile,
  fileToBase64,
  createPreviewUrl,
  revokePreviewUrl,
  UPLOAD_FOLDERS
};

export default imageUploadService;
