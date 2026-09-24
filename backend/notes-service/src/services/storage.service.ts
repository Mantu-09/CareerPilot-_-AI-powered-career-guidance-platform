import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl as getS3SignedUrl } from '@aws-sdk/s3-request-presigner';
import config from '../config/config';
import { logger } from '../utils/logger';

/**
 * StorageService
 * ──────────────
 * Generates short-lived Cloudflare R2 presigned URLs for private PDF assets.
 * R2 is S3-compatible, so the AWS SDK works out of the box.
 *
 * SECURITY GUARANTEE:
 *   - The raw pdf_url (storage key) is NEVER forwarded to the client.
 *   - All presigned URLs expire in config.r2.signedUrlTtlSeconds (default 5 min).
 *   - R2 credentials are server-side only.
 *
 * CLOUDINARY IS NOT TOUCHED — this service is only for handwritten notes PDFs.
 */
class StorageService {
  private client: S3Client;
  private bucket: string;
  private thumbBucket: string;
  private publicUrl: string;
  private ttl: number;

  constructor() {
    if (!config.r2.accountId || !config.r2.accessKeyId || !config.r2.secretAccessKey) {
      logger.warn(
        '[StorageService] CF_ACCOUNT_ID, R2_ACCESS_KEY_ID, or R2_SECRET_ACCESS_KEY not set. ' +
          'Signed URL generation will fail. Set these env vars for production.'
      );
    }

    // Cloudflare R2 endpoint follows the pattern:
    // https://<ACCOUNT_ID>.r2.cloudflarestorage.com
    this.client = new S3Client({
      region: 'auto',
      endpoint: `https://${config.r2.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId:     config.r2.accessKeyId,
        secretAccessKey: config.r2.secretAccessKey,
      },
    });

    this.bucket     = config.r2.bucket;
    this.thumbBucket = config.r2.thumbBucket;
    this.publicUrl  = config.r2.publicUrl;
    this.ttl        = config.r2.signedUrlTtlSeconds;
  }

  /**
   * Generate a presigned URL for a private PDF.
   *
   * @param storagePath  The value stored in notes.pdf_url (e.g. "notes/uuid.pdf")
   * @returns            A time-limited presigned URL (expires in `ttl` seconds)
   */
  async getSignedUrl(storagePath: string): Promise<string> {
    try {
      // NOTE: Do NOT add ResponseContentDisposition or ResponseContentType here.
      // R2 may reject these parameters with ERR_CONNECTION_RESET.
      // R2 stores Content-Type: application/pdf from the upload — Chrome will
      // render PDFs inline automatically based on Content-Type alone.
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key:    storagePath,
      });
      return await getS3SignedUrl(this.client, command, { expiresIn: this.ttl });
    } catch (err: any) {
      throw new Error(
        `Failed to generate presigned URL for "${storagePath}": ${err.message}`
      );
    }
  }

  /**
   * Stream a private R2 object directly via AWS SDK credentials.
   * Supports HTTP Range header forwarding for efficient PDF page loading.
   *
   * IMPORTANT: Use this for the PDF viewer proxy — it avoids cross-origin
   * CORS issues (browser fetches from our backend, not from R2 directly)
   * and supports range requests so Chrome's PDF viewer can load pages
   * efficiently without downloading the entire file.
   *
   * @param storagePath  The value stored in notes.pdf_url
   * @param range        Optional HTTP Range header value from the browser (e.g. "bytes=0-1048575")
   */
  async streamObject(storagePath: string, range?: string): Promise<{
    body: NodeJS.ReadableStream;
    contentLength?: number;
    contentType?: string;
    contentRange?: string;
    acceptRanges?: string;
    statusCode: number;
  }> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key:    storagePath,
        // NOTE: ResponseContentType / ResponseContentDisposition are presigned-URL-only params.
        // For direct authenticated requests we set those headers ourselves in streamPdf().
        ...(range ? { Range: range } : {}),
      });
      const response = await this.client.send(command);
      return {
        body:          response.Body as NodeJS.ReadableStream,
        contentLength: response.ContentLength,
        contentType:   response.ContentType ?? 'application/pdf',
        contentRange:  response.ContentRange,
        acceptRanges:  response.AcceptRanges,
        statusCode:    response.$metadata.httpStatusCode ?? 200,
      };
    } catch (err: any) {
      throw new Error(`Failed to stream object "${storagePath}": ${err.message}`);
    }
  }

  /**
   * Generate a presigned PUT URL so the browser can upload a PDF
   * DIRECTLY to Cloudflare R2 — the file never touches the backend server.
   *
   * @param storagePath  Destination key (e.g. "notes/uuid.pdf")
   * @param contentType  MIME type of the file (must match what the client sends)
   * @param ttlSeconds   How long the URL is valid (default: 15 min)
   * @returns            Short-lived URL the browser can PUT to directly
   */
  async getPresignedUploadUrl(
    storagePath: string,
    contentType: string,
    ttlSeconds = 900,
  ): Promise<string> {
    try {
      const command = new PutObjectCommand({
        Bucket:      this.bucket,
        Key:         storagePath,
        ContentType: contentType,
      });
      return await getS3SignedUrl(this.client, command, { expiresIn: ttlSeconds });
    } catch (err: any) {
      throw new Error(
        `Failed to generate presigned upload URL for "${storagePath}": ${err.message}`
      );
    }
  }

  /**
   * Upload a file buffer to the private notes bucket (R2).
   *
   * @param buffer    Raw file bytes
   * @param mimeType  MIME type (e.g. 'application/pdf')
   * @param destPath  Destination key inside the bucket (e.g. 'notes/uuid.pdf')
   * @returns         The storage key (destPath) — store this in notes.pdf_url
   */
  async uploadFile(buffer: Buffer, mimeType: string, destPath: string): Promise<string> {
    try {
      await this.client.send(new PutObjectCommand({
        Bucket:      this.bucket,
        Key:         destPath,
        Body:        buffer,
        ContentType: mimeType,
      }));
      return destPath;
    } catch (err: any) {
      throw new Error(`Failed to upload file to "${destPath}": ${err.message}`);
    }
  }

  /**
   * Upload a Readable stream directly to R2 — no in-memory buffer.
   * Use this for large files (e.g. 200 MB PDFs) to avoid RAM spikes / OOM.
   *
   * @param stream      Node.js Readable (e.g. fs.createReadStream)
   * @param contentLength  Byte length of the file (required by S3 PutObject)
   * @param mimeType    MIME type
   * @param destPath    Destination key inside the bucket
   */
  async uploadStream(
    stream: NodeJS.ReadableStream,
    contentLength: number,
    mimeType: string,
    destPath: string,
  ): Promise<string> {
    try {
      await this.client.send(new PutObjectCommand({
        Bucket:        this.bucket,
        Key:           destPath,
        Body:          stream as any,
        ContentLength: contentLength,
        ContentType:   mimeType,
      }));
      return destPath;
    } catch (err: any) {
      throw new Error(`Failed to stream-upload to "${destPath}": ${err.message}`);
    }
  }

  /**
   * Upload a thumbnail image to the PUBLIC thumbnails bucket.
   * Thumbnails are public — displayed directly in <img> tags on the card grid.
   * The public URL is constructed from R2_PUBLIC_URL env var (set to your R2
   * bucket's public hostname or Cloudflare custom domain).
   *
   * @param buffer    PNG/JPEG bytes
   * @param destPath  Destination key (e.g. 'thumbnails/uuid.png')
   * @returns         Public URL of the uploaded thumbnail
   */
  async uploadThumbnail(buffer: Buffer, destPath: string): Promise<string> {
    try {
      await this.client.send(new PutObjectCommand({
        Bucket:      this.thumbBucket,
        Key:         destPath,
        Body:        buffer,
        ContentType: 'image/png',
      }));

      // Construct public URL — R2_PUBLIC_URL is the public hostname of the
      // thumbnails bucket (e.g. https://pub-xxxx.r2.dev or custom domain)
      const base = this.publicUrl.replace(/\/+$/, '');
      return `${base}/${destPath}`;
    } catch (err: any) {
      throw new Error(`Failed to upload thumbnail to "${destPath}": ${err.message}`);
    }
  }

  /**
   * Delete a file from the private bucket (used when deleting a note).
   */
  async deleteFile(storagePath: string): Promise<void> {
    try {
      await this.client.send(new DeleteObjectCommand({
        Bucket: this.bucket,
        Key:    storagePath,
      }));
    } catch (err: any) {
      logger.warn(`[StorageService] Failed to delete "${storagePath}": ${err.message}`);
    }
  }

  /** TTL in seconds (included in API response so client knows when to re-fetch) */
  get urlTtlSeconds(): number {
    return this.ttl;
  }
}

export const storageService = new StorageService();
export default storageService;