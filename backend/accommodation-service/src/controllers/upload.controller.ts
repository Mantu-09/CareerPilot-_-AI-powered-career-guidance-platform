import { Request, Response } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

// Lazy Cloudinary configuration
let cloudinaryConfigured = false;
function ensureCloudinaryConfigured() {
  if (!cloudinaryConfigured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true
    });
    cloudinaryConfigured = true;
  }
}

/**
 * Upload a single base64 image to Cloudinary
 */
async function uploadToCloudinary(
  base64Data: string,
  folder: string
): Promise<{ success: boolean; url?: string; error?: string }> {
  ensureCloudinaryConfigured();

  return new Promise((resolve) => {
    // Remove data URL prefix if present
    const rawBase64 = base64Data.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(rawBase64, 'base64');

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { quality: 'auto:good' },
          { fetch_format: 'auto' }
        ],
        allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error.message);
          resolve({ success: false, error: error.message });
        } else if (result) {
          resolve({ success: true, url: result.secure_url });
        } else {
          resolve({ success: false, error: 'Unknown upload error' });
        }
      }
    );

    const readableStream = new Readable({
      read() {
        this.push(buffer);
        this.push(null);
      }
    });
    readableStream.pipe(uploadStream);
  });
}

/**
 * Upload property images (base64)
 * Accepts array of base64 images and uploads them to Cloudinary
 */
export const uploadPropertyImages = async (req: Request, res: Response) => {
  try {
    const { images } = req.body;
    console.log('Upload images request received, count:', images?.length || 0);

    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Images array is required'
      });
    }

    const uploadedImages: { url: string; type: string; caption: string }[] = [];

    for (const img of images) {
      const base64Data = img.url || img.data || img;
      const imageType = img.type || 'room';
      const caption = img.caption || '';

      if (typeof base64Data === 'string' && base64Data.startsWith('data:image')) {
        // Upload base64 image to Cloudinary
        const result = await uploadToCloudinary(
          base64Data,
          'careerpilot/accommodations'
        );

        if (result.success && result.url) {
          console.log('Uploaded to Cloudinary:', result.url.substring(0, 60));
          uploadedImages.push({
            url: result.url,
            type: imageType,
            caption: caption
          });
        } else {
          console.error('Cloudinary upload failed:', result.error);
        }
      } else if (typeof base64Data === 'string' && base64Data.startsWith('http')) {
        // Already a URL, keep it as is
        console.log('Image already URL:', base64Data.substring(0, 50));
        uploadedImages.push({
          url: base64Data,
          type: imageType,
          caption: caption
        });
      } else {
        console.log('Unknown image format, type:', typeof base64Data);
      }
    }

    console.log('Successfully processed images:', uploadedImages.length);
    res.json({
      success: true,
      message: `${uploadedImages.length} image(s) uploaded successfully`,
      data: { images: uploadedImages }
    });
  } catch (error: any) {
    console.error('Error uploading images:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload images',
      error: error?.message || 'Unknown error'
    });
  }
};
