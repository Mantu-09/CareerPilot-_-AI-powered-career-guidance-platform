import { createClient, SupabaseClient } from '@supabase/supabase-js';
import config from '../config/config';
import { logger } from '../utils/logger';

/**
 * StorageService
 * ──────────────
 * Generates short-lived Supabase signed URLs for private PDF assets.
 *
 * SECURITY GUARANTEE:
 *   - The raw pdf_url (storage key) is NEVER forwarded to the client.
 *   - All signed URLs expire in config.supabase.signedUrlTtlSeconds (default 5 min).
 *   - The Supabase service-role key is server-side only.
 */
class StorageService {
  private client: SupabaseClient;
  private bucket: string;
  private ttl: number;

  constructor() {
    if (!config.supabase.url || !config.supabase.serviceKey) {
      logger.warn(
        '[StorageService] SUPABASE_URL or SUPABASE_SERVICE_KEY not set. ' +
          'Signed URL generation will fail. Set these env vars for production.'
      );
    }
    this.client = createClient(config.supabase.url, config.supabase.serviceKey, {
      auth: { persistSession: false },
    });
    this.bucket = config.supabase.notesBucket;
    this.ttl = config.supabase.signedUrlTtlSeconds;
  }

  /**
   * Generate a signed URL for a private PDF.
   *
   * @param storagePath  The value stored in notes.pdf_url (e.g. "notes/uuid.pdf")
   * @returns            A time-limited signed URL (expires in `ttl` seconds)
   */
  async getSignedUrl(storagePath: string): Promise<string> {
    const { data, error } = await this.client.storage
      .from(this.bucket)
      .createSignedUrl(storagePath, this.ttl);

    if (error || !data?.signedUrl) {
      throw new Error(
        `Failed to generate signed URL for storage path "${storagePath}": ${error?.message ?? 'no URL returned'}`
      );
    }

    return data.signedUrl;
  }

  /**
   * Upload a file buffer to the private notes bucket.
   *
   * @param buffer    Raw file bytes
   * @param mimeType  MIME type (e.g. 'application/pdf', 'image/png')
   * @param destPath  Destination key inside the bucket (e.g. 'notes/uuid.pdf')
   * @returns         The storage key (destPath) — store this in notes.pdf_url
   */
  async uploadFile(buffer: Buffer, mimeType: string, destPath: string): Promise<string> {
    const { error } = await this.client.storage
      .from(this.bucket)
      .upload(destPath, buffer, {
        contentType: mimeType,
        upsert: false,
      });

    if (error) {
      throw new Error(`Failed to upload file to "${destPath}": ${error.message}`);
    }
    return destPath;
  }

  /**
   * Upload a thumbnail image to the PUBLIC thumbnails bucket (separate bucket).
   * Thumbnails are public — they are displayed directly in <img> tags on the card grid.
   *
   * @param buffer    PNG/JPEG bytes
   * @param destPath  Destination key (e.g. 'thumbnails/uuid.png')
   * @returns         Public URL of the uploaded thumbnail
   */
  async uploadThumbnail(buffer: Buffer, destPath: string): Promise<string> {
    const thumbBucket = process.env.NOTES_THUMB_BUCKET || 'notes-thumbnails';
    const { error } = await this.client.storage
      .from(thumbBucket)
      .upload(destPath, buffer, { contentType: 'image/png', upsert: true });

    if (error) {
      throw new Error(`Failed to upload thumbnail to "${destPath}": ${error.message}`);
    }

    const { data } = this.client.storage.from(thumbBucket).getPublicUrl(destPath);
    return data.publicUrl;
  }

  /**
   * Delete a file from the private bucket (used when deleting a note).
   */
  async deleteFile(storagePath: string): Promise<void> {
    const { error } = await this.client.storage
      .from(this.bucket)
      .remove([storagePath]);
    if (error) {
      logger.warn(`[StorageService] Failed to delete "${storagePath}": ${error.message}`);
    }
  }

  /** TTL in seconds (for including in API response so client knows when to re-fetch) */
  get urlTtlSeconds(): number {
    return this.ttl;
  }
}

export const storageService = new StorageService();
export default storageService;