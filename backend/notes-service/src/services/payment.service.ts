import Razorpay from 'razorpay';
import * as crypto from 'crypto';
import config from '../config/config';
import { logger } from '../utils/logger';

// ─── Razorpay client ──────────────────────────────────────────────────────────
// Lazily constructed so missing env vars don't crash on import in test/dev
let _client: Razorpay | null = null;
const getClient = (): Razorpay => {
  if (!_client) {
    if (!config.razorpay.keyId || !config.razorpay.keySecret) {
      logger.warn(
        '[PaymentService] RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET not set. ' +
        'QR creation will fail. Set these env vars for payment functionality.'
      );
    }
    _client = new Razorpay({
      key_id:     config.razorpay.keyId,
      key_secret: config.razorpay.keySecret,
    });
  }
  return _client;
};

// ─── Types ────────────────────────────────────────────────────────────────────
export interface QrCodeResult {
  qrCodeId:   string;   // Razorpay QR Code ID — store in note_purchases
  imageUrl:   string;   // UPI QR image URL to display in modal
  closeBy:    number;   // Unix timestamp when QR expires
}

// ─── QR Code creation ─────────────────────────────────────────────────────────
/**
 * Create a single-use, fixed-amount Razorpay UPI QR code.
 *
 * @param noteId         UUID of the note being purchased
 * @param userId         UUID of the purchasing user
 * @param amountPaise    Price in paise (e.g. 4900 = ₹49)
 * @param expiryMinutes  Minutes until QR expires (default: from config)
 */
export async function createQrCode(
  noteId: string,
  userId: string,
  amountPaise: number,
  expiryMinutes = config.razorpay.qrExpiryMinutes
): Promise<QrCodeResult> {
  const closeBy = Math.floor(Date.now() / 1000) + expiryMinutes * 60;

  const response = await getClient().qrCode.create({
    type:           'upi_qr',
    usage:          'single_use',
    fixed_amount:   true,
    payment_amount: amountPaise,
    description:    `Note #${noteId} download - CareerPilot`,
    close_by:       closeBy,
    notes: {
      note_id: noteId,
      user_id: userId,
    },
  } as any);   // Razorpay SDK types for qrCode are not fully typed

  const qr = response as any;

  if (!qr?.id || !qr?.image_url) {
    logger.error('[PaymentService] Unexpected Razorpay QR response:', qr);
    throw new Error('Razorpay returned an invalid QR code response');
  }

  return {
    qrCodeId: qr.id       as string,
    imageUrl: qr.image_url as string,
    closeBy:  qr.close_by  as number,
  };
}

// ─── Webhook signature verification ──────────────────────────────────────────
/**
 * Verify the X-Razorpay-Signature header against the raw request body.
 *
 * Uses timing-safe comparison to prevent timing-based attacks.
 *
 * @param rawBody    Raw Buffer/string from express.raw() middleware
 * @param signature  Value of X-Razorpay-Signature header
 * @returns          true if valid, false if tampered/invalid
 */
export function verifyWebhookSignature(
  rawBody: Buffer | string,
  signature: string
): boolean {
  if (!config.razorpay.webhookSecret) {
    logger.error('[PaymentService] RAZORPAY_WEBHOOK_SECRET is not set — cannot verify webhook');
    return false;
  }

  const expectedHmac = crypto
    .createHmac('sha256', config.razorpay.webhookSecret)
    .update(rawBody)
    .digest('hex');

  // timingSafeEqual requires same-length Buffers
  const expected = Buffer.from(expectedHmac, 'hex');
  const received = Buffer.from(signature, 'hex');

  if (expected.length !== received.length) return false;

  return crypto.timingSafeEqual(expected, received);
}
