import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const UPLOADS_DIR = path.join(__dirname, '../../uploads/properties');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

/**
 * Upload property images (base64)
 * Accepts array of base64 images and saves them locally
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

      // Check if it's a base64 string
      if (typeof base64Data === 'string' && base64Data.startsWith('data:image')) {
        // Extract the base64 content
        const matches = base64Data.match(/^data:image\/(\w+);base64,(.+)$/);
        
        if (matches) {
          const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
          const data = matches[2];
          const filename = `${uuidv4()}.${ext}`;
          const filepath = path.join(UPLOADS_DIR, filename);

          // Save file
          fs.writeFileSync(filepath, data, 'base64');
          console.log('Saved image:', filename);

          uploadedImages.push({
            url: `/uploads/properties/${filename}`,
            type: imageType,
            caption: caption
          });
        } else {
          console.log('Invalid base64 format for image');
        }
      } else if (typeof base64Data === 'string' && base64Data.startsWith('http')) {
        // It's already a URL, keep it as is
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
