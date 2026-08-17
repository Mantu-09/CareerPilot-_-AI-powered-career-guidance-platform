import { Router } from 'express';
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

const router = Router();

// ─── Rate Limiters ────────────────────────────────────────────────────────────

/** General listing: streams / subjects / paginated notes */
const listingLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxGeneral,
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Prefer user ID for authenticated requests so limits are per-user, not per-IP
    const user = (req as any).user;
    return user?.userId ?? req.ip ?? 'unknown';
  },
});

/**
 * Viewer limiter — tighter, applied only to GET /:id
 * This endpoint:
 *   1. Generates a signed URL (costs a Supabase Storage API call)
 *   2. Increments view_count
 * Kept low to deter bulk scraping of the entire catalogue.
 */
const viewerLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,   // 15 min window
  max: config.rateLimit.maxViewer,       // 30 per window by default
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

// ─── Routes ───────────────────────────────────────────────────────────────────
//
// IMPORTANT: More-specific paths MUST come before wildcard /:slug / /:id
// to avoid Express swallowing them as param matches.
//
// Route map:
//   GET /streams                        → listStreams
//   GET /streams/:slug/subjects         → listSubjects
//   GET /streams/:slug                  → listNotes  (with ?subject=&semester=&search=&sort=&page=)
//   GET /:id                            → getNote   (metadata + secure viewer URL)

// Public listing endpoints (optional auth so user context is available for future use)
router.get(
  '/streams',
  optionalAuth,
  listingLimiter,
  listStreams
);

// /:slug/subjects — must come BEFORE /:slug to avoid param collision
router.get(
  '/streams/:slug/subjects',
  optionalAuth,
  listingLimiter,
  listSubjects
);

router.get(
  '/streams/:slug',
  optionalAuth,
  listingLimiter,
  listNotes
);

// Payment + download routes — all require auth
// IMPORTANT: These specific-path routes MUST be listed BEFORE GET /:id
// to prevent Express matching 'create-payment' / 'my-purchases' as a UUID param.
router.get(
  '/my-purchases',
  authenticateToken,
  listMyPurchases
);

router.post(
  '/:id/create-payment',
  authenticateToken,
  createPayment
);

router.get(
  '/:id/purchase-status',
  authenticateToken,
  getPurchaseStatus
);

router.get(
  '/:id/download',
  authenticateToken,
  downloadNote
);

// PDF stream proxy — must be before /:id to avoid param collision
// Same auth as getNote; streams PDF bytes through the backend (fixes Chrome iframe block)
router.get(
  '/:id/view',
  authenticateToken,
  viewerLimiter,
  streamPdf
);

// Viewer endpoint — requires auth + tighter rate limit
// Authenticated: user-scoped view tracking + rate limit by user ID
router.get(
  '/:id',
  authenticateToken,
  viewerLimiter,
  getNote
);

export default router;