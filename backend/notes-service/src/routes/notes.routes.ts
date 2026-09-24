import { Router, Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticateToken, optionalAuth } from '../middleware/auth';
import {
  listStreams,
  listSubjects,
  listNotes,
  getNote,
  streamPdf,
  createPayment,
  getPurchaseStatus,
  downloadNote,
  listMyPurchases,
} from '../controllers/notes.controller';
import config from '../config/config';
import storageService from '../services/storage.service';
import Note from '../models/Note.model';

const router = Router();

// --- Rate Limiters ---

const listingLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxGeneral,
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const user = (req as any).user;
    return user?.userId ?? req.ip ?? 'unknown';
  },
});

const viewerLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxViewer,
  message: {
    success: false,
    message: 'You have viewed too many notes recently. Please wait a few minutes and try again.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const user = (req as any).user;
    return user?.userId ?? req.ip ?? 'unknown';
  },
});

// --- Routes ---

router.get('/streams', optionalAuth, listingLimiter, listStreams);
router.get('/streams/:slug/subjects', optionalAuth, listingLimiter, listSubjects);
router.get('/streams/:slug', optionalAuth, listingLimiter, listNotes);

// Payment + download routes (must be before /:id)
router.get('/my-purchases', authenticateToken, listMyPurchases);
router.post('/:id/create-payment', authenticateToken, createPayment);
router.get('/:id/purchase-status', authenticateToken, getPurchaseStatus);
router.get('/:id/download', authenticateToken, downloadNote);

// PDF stream proxy — strip X-Frame-Options on ALL responses (even 401/503 errors)
// so Chrome doesn't block the iframe. Helmet sets DENY globally; we override here.
const allowIframe = (_req: Request, res: Response, next: NextFunction) => {
  // Intercept ALL response writes to ensure X-Frame-Options is removed
  const originalWriteHead = res.writeHead.bind(res);
  res.writeHead = function (statusCode: number, ...args: any[]) {
    res.removeHeader('X-Frame-Options');
    const frameAncestors = "'self' https://careerpilot.software https://www.careerpilot.software http://localhost:3000";
    res.setHeader('Content-Security-Policy', `frame-ancestors ${frameAncestors}`);
    return originalWriteHead(statusCode, ...args);
  } as any;
  next();
};
router.get('/:id/view', allowIframe, authenticateToken, viewerLimiter, streamPdf);

// --- TEMPORARY DIAGNOSTIC (remove after debugging) ---
router.get('/debug/:noteId', async (req: Request, res: Response) => {
  const { noteId } = req.params;
  const diag: Record<string, unknown> = { noteId, ts: new Date().toISOString() };
  try {
    const note = await Note.findOne({ where: { id: noteId } });
    if (!note) { res.json({ ...diag, error: 'Note not found in DB' }); return; }
    diag.pdfUrl = note.pdfUrl;
    diag.status = note.status;
    diag.title = note.title;

    // Generate presigned URL for direct browser testing
    try {
      const presignedUrl = await storageService.getSignedUrl(note.pdfUrl);
      diag.presignedUrl = presignedUrl;
      diag.presignedUrlPrefix = presignedUrl.substring(0, 80);
    } catch (signErr: any) {
      diag.presignedUrlError = signErr.message;
    }

    try {
      const result = await storageService.streamObject(note.pdfUrl, 'bytes=0-1023');
      diag.r2Status = result.statusCode;
      diag.r2ContentLength = result.contentLength;
      diag.r2ContentType = result.contentType;
      diag.r2ContentRange = result.contentRange;
      diag.r2AcceptRanges = result.acceptRanges;

      let totalBytes = 0;
      const chunks: Buffer[] = [];
      for await (const chunk of result.body as AsyncIterable<Uint8Array>) {
        chunks.push(Buffer.from(chunk));
        totalBytes += chunk.length;
        if (totalBytes > 1024) break;
      }
      diag.firstBytesLength = totalBytes;
      diag.isPdf = Buffer.concat(chunks).slice(0, 4).toString() === '%PDF';
      diag.streamOk = true;
    } catch (r2Err: any) {
      diag.streamOk = false;
      diag.r2Error = r2Err.message;
      diag.r2ErrorCode = r2Err.$metadata?.httpStatusCode;
    }

    res.json(diag);
  } catch (err: any) {
    res.json({ ...diag, error: err.message });
  }
});

// Viewer endpoint (must be last)
router.get('/:id', authenticateToken, viewerLimiter, getNote);

export default router;