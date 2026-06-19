import rateLimit from 'express-rate-limit';

/**
 * Relaxed rate limiter for lightweight polling endpoints (e.g., notification unread-count badge).
 * 30 requests per minute per IP — generous enough for badge polling every 5 minutes,
 * but still protects against runaway clients.
 */
export const pollLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please slow down.' },
});
