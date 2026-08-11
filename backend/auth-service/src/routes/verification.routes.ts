import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { verifyFirebaseToken, isFirebaseConfigured } from '../config/firebase-admin';
import User from '../models/User.model';
import { logger } from '../utils/logger';

const router = Router();

// ────────────────────────────────────────────────────────────────────────────
// Fallback OTP helpers (used when Firebase is not configured)
// ────────────────────────────────────────────────────────────────────────────
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

const OTP_EXPIRY_MINUTES = 10;

// ────────────────────────────────────────────────────────────────────────────
// GET  /api/v1/verify/provider
// Returns which verification provider is active so the frontend can adapt
// ────────────────────────────────────────────────────────────────────────────
router.get('/provider', authenticate, (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      provider: isFirebaseConfigured() ? 'firebase' : 'local',
      firebase: isFirebaseConfigured(),
    },
  });
});

// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  FIREBASE-VERIFIED ENDPOINTS                                          ║
// ║  Frontend sends Firebase ID token → backend verifies → updates DB     ║
// ╚══════════════════════════════════════════════════════════════════════════╝

/**
 * @route   POST /api/v1/verify/firebase-email
 * @desc    Verify email using Firebase ID token
 *          Frontend should call this AFTER firebase email verification is complete
 * @access  Private (JWT)
 * @body    { firebaseIdToken: string }
 */
router.post('/firebase-email', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { firebaseIdToken } = req.body;

    if (!firebaseIdToken) {
      return res.status(400).json({ success: false, message: 'Firebase ID token is required' });
    }

    const decoded = await verifyFirebaseToken(firebaseIdToken);
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid or expired Firebase token' });
    }

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.emailVerified) return res.status(400).json({ success: false, message: 'Email is already verified' });

    if (!decoded.email_verified) {
      return res.status(400).json({ success: false, message: 'Email not yet verified in Firebase.' });
    }

    if (decoded.email && decoded.email.toLowerCase() !== user.email.toLowerCase()) {
      logger.warn(`⚠️ Firebase email mismatch: Firebase=${decoded.email} DB=${user.email} userId=${userId}`);
      return res.status(400).json({ success: false, message: 'Email mismatch between Firebase and your account' });
    }

    await user.update({ emailVerified: true, emailOtp: undefined, emailOtpExpiry: undefined });
    logger.info(`✅ Email verified via Firebase for ${user.email}`);

    res.json({ success: true, message: 'Email verified successfully via Firebase!', data: { emailVerified: true } });
  } catch (error: any) {
    logger.error('Firebase email verification error:', error);
    res.status(500).json({ success: false, message: 'Verification failed' });
  }
});

/**
 * @route   POST /api/v1/verify/firebase-phone
 * @desc    Verify phone using Firebase ID token (after phone auth flow)
 * @access  Private (JWT)
 * @body    { firebaseIdToken: string }
 */
router.post('/firebase-phone', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { firebaseIdToken } = req.body;

    if (!firebaseIdToken) {
      return res.status(400).json({ success: false, message: 'Firebase ID token is required' });
    }

    const decoded = await verifyFirebaseToken(firebaseIdToken);
    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Invalid or expired Firebase token' });
    }

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.phoneVerified) return res.status(400).json({ success: false, message: 'Phone is already verified' });

    if (!decoded.phone_number) {
      return res.status(400).json({ success: false, message: 'No phone number found in Firebase token.' });
    }

    // Normalize and match phone numbers
    const firebaseDigits = decoded.phone_number.replace(/\D/g, '');
    const userDigits = (user.phone || '').replace(/\D/g, '');
    const phoneMatch = !userDigits || firebaseDigits.endsWith(userDigits) || userDigits.endsWith(firebaseDigits) || firebaseDigits === userDigits;

    if (!phoneMatch) {
      logger.warn(`⚠️ Phone mismatch: Firebase=${decoded.phone_number} DB=${user.phone} userId=${userId}`);
      return res.status(400).json({ success: false, message: 'Phone number mismatch' });
    }

    const updateData: any = { phoneVerified: true, phoneOtp: undefined, phoneOtpExpiry: undefined };
    if (!user.phone) updateData.phone = decoded.phone_number;

    await user.update(updateData);
    logger.info(`✅ Phone verified via Firebase for ${decoded.phone_number}`);

    res.json({ success: true, message: 'Phone verified successfully via Firebase!', data: { phoneVerified: true, phone: decoded.phone_number } });
  } catch (error: any) {
    logger.error('Firebase phone verification error:', error);
    res.status(500).json({ success: false, message: 'Verification failed' });
  }
});

// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  FALLBACK LOCAL OTP ENDPOINTS                                         ║
// ║  Used when Firebase is NOT configured (dev/testing)                    ║
// ╚══════════════════════════════════════════════════════════════════════════╝

router.post('/send-email-otp', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.emailVerified) return res.status(400).json({ success: false, message: 'Email is already verified' });

    const otp = generateOTP();
    const expiry = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    await user.update({ emailOtp: otp, emailOtpExpiry: expiry });

    logger.info(`📧 EMAIL OTP for ${user.email}: ${otp}`);
    console.log(`\n══════════════════════════════════════`);
    console.log(`  📧  EMAIL VERIFICATION OTP`);
    console.log(`  User : ${user.email}`);
    console.log(`  OTP  : ${otp}`);
    console.log(`  Valid: ${OTP_EXPIRY_MINUTES} minutes`);
    console.log(`══════════════════════════════════════\n`);

    res.json({
      success: true,
      message: `OTP sent to ${user.email}`,
      // devOtp intentionally removed — OTP is logged to server console above for dev debugging.
      // Returning the OTP in the HTTP response body creates an account-takeover vector
      // on any internet-accessible staging/QA server where NODE_ENV is not 'production'.
      data: { email: user.email, expiresInMinutes: OTP_EXPIRY_MINUTES },
    });
  } catch (error) {
    logger.error('Error sending email OTP:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
});

router.post('/verify-email-otp', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { otp } = req.body;
    if (!otp) return res.status(400).json({ success: false, message: 'OTP is required' });

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.emailVerified) return res.status(400).json({ success: false, message: 'Email is already verified' });
    if (!user.emailOtp || !user.emailOtpExpiry) return res.status(400).json({ success: false, message: 'No OTP was requested.' });

    if (new Date() > new Date(user.emailOtpExpiry)) {
      await user.update({ emailOtp: undefined, emailOtpExpiry: undefined });
      return res.status(400).json({ success: false, message: 'OTP has expired.' });
    }
    if (user.emailOtp !== otp.toString().trim()) return res.status(400).json({ success: false, message: 'Invalid OTP.' });

    await user.update({ emailVerified: true, emailOtp: undefined, emailOtpExpiry: undefined });
    logger.info(`✅ Email verified (local OTP) for ${user.email}`);
    res.json({ success: true, message: 'Email verified successfully!', data: { emailVerified: true } });
  } catch (error) {
    logger.error('Error verifying email OTP:', error);
    res.status(500).json({ success: false, message: 'Failed to verify OTP' });
  }
});

router.post('/send-phone-otp', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.phoneVerified) return res.status(400).json({ success: false, message: 'Phone is already verified' });
    if (!user.phone) return res.status(400).json({ success: false, message: 'No phone number registered.' });

    const otp = generateOTP();
    const expiry = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    await user.update({ phoneOtp: otp, phoneOtpExpiry: expiry });

    logger.info(`📱 PHONE OTP for ${user.phone}: ${otp}`);
    console.log(`\n══════════════════════════════════════`);
    console.log(`  📱  PHONE VERIFICATION OTP`);
    console.log(`  Phone: ${user.phone}`);
    console.log(`  OTP  : ${otp}`);
    console.log(`  Valid : ${OTP_EXPIRY_MINUTES} minutes`);
    console.log(`══════════════════════════════════════\n`);

    res.json({
      success: true,
      message: `OTP sent to ${user.phone}`,
      // devOtp intentionally removed — see send-email-otp comment above.
      data: { phone: user.phone, expiresInMinutes: OTP_EXPIRY_MINUTES },
    });
  } catch (error) {
    logger.error('Error sending phone OTP:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
});

router.post('/verify-phone-otp', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { otp } = req.body;
    if (!otp) return res.status(400).json({ success: false, message: 'OTP is required' });

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.phoneVerified) return res.status(400).json({ success: false, message: 'Phone is already verified' });
    if (!user.phoneOtp || !user.phoneOtpExpiry) return res.status(400).json({ success: false, message: 'No OTP was requested.' });

    if (new Date() > new Date(user.phoneOtpExpiry)) {
      await user.update({ phoneOtp: undefined, phoneOtpExpiry: undefined });
      return res.status(400).json({ success: false, message: 'OTP has expired.' });
    }
    if (user.phoneOtp !== otp.toString().trim()) return res.status(400).json({ success: false, message: 'Invalid OTP.' });

    await user.update({ phoneVerified: true, phoneOtp: undefined, phoneOtpExpiry: undefined });
    logger.info(`✅ Phone verified (local OTP) for ${user.phone}`);
    res.json({ success: true, message: 'Phone verified successfully!', data: { phoneVerified: true } });
  } catch (error) {
    logger.error('Error verifying phone OTP:', error);
    res.status(500).json({ success: false, message: 'Failed to verify OTP' });
  }
});

export default router;
