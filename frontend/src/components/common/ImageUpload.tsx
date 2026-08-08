import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  X,
  Check,
  AlertCircle,
  Image as ImageIcon,
  Loader2
} from 'lucide-react';
import {
  uploadImage,
  uploadProfileImage,
  validateImageFile,
  createPreviewUrl,
  revokePreviewUrl,
  UPLOAD_FOLDERS,
  UploadFolder
} from '../../services/imageUpload';

interface ImageUploadProps {
  onUploadComplete?: (result: { url: string; publicId: string }) => void;
  onError?: (error: string) => void;
  folder?: UploadFolder;
  variant?: 'default' | 'profile' | 'compact';
  maxSizeMB?: number;
  className?: string;
  existingImageUrl?: string;
  placeholder?: string;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  onUploadComplete,
  onError,
  folder = UPLOAD_FOLDERS.MISC,
  variant = 'default',
  maxSizeMB = 10,
  className = '',
  existingImageUrl,
  placeholder = 'Click or drag to upload image'
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(existingImageUrl || null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(existingImageUrl || null);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    // Validate file
    const validation = validateImageFile(file, { maxSizeMB });
    if (!validation.valid) {
      setError(validation.error || 'Invalid file');
      onError?.(validation.error || 'Invalid file');
      return;
    }

    // Clean up previous preview
    if (previewUrl && !existingImageUrl) {
      revokePreviewUrl(previewUrl);
    }

    // Set preview
    const preview = createPreviewUrl(file);
    setPreviewUrl(preview);
    setError(null);
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => Math.min(prev + 10, 90));
    }, 200);

    try {
      // Upload based on variant
      const result = variant === 'profile'
        ? await uploadProfileImage(file)
        : await uploadImage(file, folder);

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (result.success && result.data) {
        setUploadedUrl(result.data.url);
        onUploadComplete?.({
          url: result.data.url,
          publicId: result.data.publicId
        });
      } else {
        setError(result.error || 'Upload failed');
        onError?.(result.error || 'Upload failed');
        setPreviewUrl(existingImageUrl || null);
      }
    } catch (err) {
      clearInterval(progressInterval);
      const errorMsg = err instanceof Error ? err.message : 'Upload failed';
      setError(errorMsg);
      onError?.(errorMsg);
      setPreviewUrl(existingImageUrl || null);
    } finally {
      setIsUploading(false);
    }
  }, [folder, variant, maxSizeMB, previewUrl, existingImageUrl, onUploadComplete, onError]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const clearImage = () => {
    if (previewUrl && !existingImageUrl) {
      revokePreviewUrl(previewUrl);
    }
    setPreviewUrl(null);
    setUploadedUrl(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  // Profile variant - circular with overlay
  if (variant === 'profile') {
    return (
      <div className={`relative ${className}`}>
        <div
          onClick={handleClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            relative w-32 h-32 rounded-full overflow-hidden cursor-pointer
            border-4 transition-all duration-300
            ${isDragging 
              ? 'border-blue-500 shadow-lg dark:shadow-gray-900/30 shadow-blue-500/30' 
              : 'border-gray-200 dark:border-gray-700 hover:border-blue-400'
            }
            ${error ? 'border-red-500' : ''}
          `}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              <ImageIcon className="w-10 h-10 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
            </div>
          )}

          {/* Overlay */}
          <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
            {isUploading ? (
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            ) : (
              <Upload className="w-8 h-8 text-white" />
            )}
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
          aria-label="Upload profile image"
        />

        {/* Clear button */}
        {previewUrl && !isUploading && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              clearImage();
            }}
            className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
            aria-label="Remove image"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute -bottom-6 left-0 right-0 text-xs text-red-500 text-center"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Compact variant - small inline upload
  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div
          onClick={handleClick}
          className={`
            relative w-16 h-16 rounded-lg overflow-hidden cursor-pointer
            border-2 border-dashed transition-all duration-300
            ${isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30' : 'border-gray-300 dark:border-gray-600 hover:border-blue-400'}
          `}
        >
          {previewUrl ? (
            <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              {isUploading ? (
                <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
              ) : (
                <Upload className="w-5 h-5 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
              )}
            </div>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
          aria-label="Upload image"
        />

        <div className="flex-1 min-w-0">
          {uploadedUrl ? (
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm">
              <Check className="w-4 h-4" />
              <span>Uploaded successfully</span>
            </div>
          ) : error ? (
            <div className="flex items-center gap-2 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4" />
              <span className="truncate">{error}</span>
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isUploading ? 'Uploading...' : 'Click to upload'}
            </p>
          )}
        </div>
      </div>
    );
  }

  // Default variant - full dropzone
  return (
    <div className={className}>
      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-8 cursor-pointer
          transition-all duration-300 text-center
          ${isDragging 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-gray-700 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800/50'
          }
          ${error ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          className="hidden"
          aria-label="Upload image"
        />

        {previewUrl ? (
          <div className="relative inline-block">
            <img
              src={previewUrl}
              alt="Preview"
              className="max-h-48 rounded-lg mx-auto"
            />
            {!isUploading && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  clearImage();
                }}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600"
                aria-label="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              {isUploading ? (
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              ) : (
                <Upload className="w-8 h-8 text-blue-500" />
              )}
            </div>
            <p className="text-gray-700 dark:text-gray-300 font-medium mb-1">
              {isDragging ? 'Drop image here' : placeholder}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              PNG, JPG, GIF up to {maxSizeMB}MB
            </p>
          </>
        )}

        {/* Progress bar */}
        {isUploading && (
          <div className="mt-4 w-full max-w-xs mx-auto">
            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                className="h-full bg-blue-500 rounded-full"
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{uploadProgress}%</p>
          </div>
        )}
      </div>

      {/* Error/Success message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 flex items-center gap-2 text-red-500 text-sm"
          >
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </motion.div>
        )}
        {uploadedUrl && !error && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 flex items-center gap-2 text-green-600 dark:text-green-400 text-sm"
          >
            <Check className="w-4 h-4" />
            <span>Image uploaded successfully</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ImageUpload;
