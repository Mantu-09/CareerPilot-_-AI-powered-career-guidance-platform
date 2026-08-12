import { Router } from 'express';
import { handleRazorpayWebhook } from '../controllers/webhook.controller';

const router = Router();

/**
 * POST /api/payments/razorpay/webhook
 *
 * IMPORTANT: This route is mounted in index.ts with express.raw({ type: 'application/json' })
 * as per-route body parser — BEFORE the global express.json() middleware.
 * This is required for correct Razorpay HMAC-SHA256 signature verification.
 */
router.post('/webhook', handleRazorpayWebhook);

export default router;
