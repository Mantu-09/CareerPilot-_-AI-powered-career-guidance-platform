/**
 * College Finder — CSV Upload Middleware
 *
 * Enforces upload safety invariants:
 *   • Memory storage (no writing to ephemeral disk)
 *   • Max file size: 5 MB
 *   • CSV format only (validates extension and MIME type)
 */

import multer, { FileFilterCallback } from 'multer';
import { Request, Response, NextFunction } from 'express';
import path from 'path';

const ALLOWED_MIME_TYPES = new Set([
  'text/csv',
  'text/plain',
  'application/csv',
  'application/vnd.ms-excel',
  'application/x-csv',
  'text/comma-separated-values',
]);

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.csv') {
      return cb(new Error('Only CSV files are allowed (.csv extension required)'));
    }

    if (file.mimetype && !ALLOWED_MIME_TYPES.has(file.mimetype.toLowerCase())) {
      // In case browser sends unexpected generic octet-stream, check extension as primary
      if (file.mimetype !== 'application/octet-stream') {
        return cb(new Error(`Invalid MIME type: ${file.mimetype}. Expected CSV.`));
      }
    }

    cb(null, true);
  },
});

export const cfCsvUpload = (req: Request, res: Response, next: NextFunction) => {
  const single = upload.single('file');
  single(req, res, (err: any) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File size exceeds maximum allowed limit of 5 MB',
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`,
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'File upload failed',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No CSV file provided. Please attach a file with form field "file"',
      });
    }

    next();
  });
};
