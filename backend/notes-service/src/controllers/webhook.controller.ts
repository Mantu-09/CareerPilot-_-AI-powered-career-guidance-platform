import { Request, Response } from 'express';
import { verifyWebhookSignature } from '../services/payment.service';
import { NotePurchase } from '../models';
import { logger } from '../utils/logger';

/**
 * POST /api/payments/razorpay/webhook
 *
 * Receives Razorpay webhook events. Handles only `qr_code.credited`.
 * All other events are acknowledged with 200 and ignored.
 *
 * CRITICAL SECURITY NOTES:
 *  - This handler MUST receive the raw request body (not JSON-parsed).
 *    Mount it with express.raw({ type: 'application/json' }) BEFORE express.json().
 *  - Signature verification is done with crypto.timingSafeEqual.
 *  - No DB change happens unless signature is valid AND event is qr_code.credited.
 *  - Handler is idempotent: replayed events for already-paid purchases are a no-op.
 */
export async function handleRazorpayWebhook(req: Request, res: Response): Promise<void> {
  const signature = req.headers['x-razorpay-signature'] as string | undefined;

  // ── 1. Signature verification (must happen on raw body) ───────────────────
  if (!signature) {
    logger.warn('[webhook] Missing X-Razorpay-Signature header');
    res.status(401).json({ success: false, message: 'Missing signature' });
    return;
  }

  const rawBody = req.body as Buffer;   // express.raw() gives us a Buffer

  const isValid = verifyWebhookSignature(rawBody, signature);
  if (!isValid) {
    logger.warn('[webhook] Invalid Razorpay signature — request rejected');
    res.status(401).json({ success: false, message: 'Invalid signature' });
    return;
  }

  // ── 2. Parse JSON from verified raw body ──────────────────────────────────
  let payload: any;
  try {
    payload = JSON.parse(rawBody.toString('utf8'));
  } catch {
    res.status(400).json({ success: false, message: 'Invalid JSON body' });
    return;
  }

  const event: string = payload.event;
  logger.info(`[webhook] Received Razorpay event: ${event}`);

  // ── 3. Only process qr_code.credited ─────────────────────────────────────
  if (event !== 'qr_code.credited') {
    // Acknowledge all other events immediately (Razorpay retries on non-2xx)
    res.json({ received: true });
    return;
  }

  // ── 4. Extract identifiers ────────────────────────────────────────────────
  const qrCodeId  = payload?.payload?.qr_code?.entity?.id  as string | undefined;
  const paymentId = payload?.payload?.payment?.entity?.id   as string | undefined;

  if (!qrCodeId || !paymentId) {
    logger.error('[webhook] qr_code.credited missing qrCodeId or paymentId', payload);
    // Return 200 so Razorpay stops retrying a malformed event
    res.json({ received: true });
    return;
  }

  // ── 5. Find the pending purchase row ─────────────────────────────────────
  const purchase = await NotePurchase.findOne({
    where: { razorpayQrCodeId: qrCodeId },
  });

  if (!purchase) {
    logger.warn(`[webhook] No note_purchases row found for QR ID: ${qrCodeId}`);
    res.json({ received: true });
    return;
  }

  // ── 6. Idempotency guard ──────────────────────────────────────────────────
  if (purchase.paymentStatus === 'paid') {
    logger.info(`[webhook] Purchase ${purchase.id} already paid — skipping update`);
    res.json({ received: true });
    return;
  }

  // ── 7. Mark as paid ───────────────────────────────────────────────────────
  await purchase.update({
    paymentStatus:      'paid',
    razorpayPaymentId:  paymentId,
  });

  logger.info(
    `[webhook] ✅ Purchase ${purchase.id} marked PAID — ` +
    `note=${purchase.noteId}, user=${purchase.userId}, payment=${paymentId}`
  );

  res.json({ received: true });
}
