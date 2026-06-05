/**
 * deadlineAlerts.ts
 * ─────────────────
 * Daily cron jobs for proactive student nudges:
 *   1. deadlineAlertJob    — fires when exam registration closes in 1/3/5/7 days
 *   2. reEngagementJob     — nudges users who haven't chatted in 7 days
 *   3. cleanupJob          — deletes notifications older than 30 days
 *
 * Schedule: Only runs in production (NODE_ENV === 'production').
 * All times are IST (Asia/Kolkata) via node-cron timezone option.
 */

import cron from 'node-cron';
import { pool } from '../config/database';
import { sendPushToUser } from '../services/pushNotification';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Build a plain-English time string for the deadline.
 * e.g. 1 → "tomorrow", 3 → "in 3 days", 7 → "in 7 days"
 */
function daysLabel(daysUntil: number): string {
  if (daysUntil === 1) return 'tomorrow';
  return `in ${daysUntil} days`;
}

// ─── Job 1: Deadline Alert Job ────────────────────────────────────────────────

/**
 * Runs daily at 09:00 IST.
 * Finds exams whose registration closes in exactly 1, 3, 5, or 7 days.
 * Matches against user profiles' targetExams field (JSON array).
 * Inserts a notification if one hasn't been sent yet for this exam+user+deadline.
 */
export async function deadlineAlertJob(): Promise<void> {
  if (!isProduction()) {
    console.log('[DeadlineAlert] Skipped — not in production');
    return;
  }

  console.log('[DeadlineAlert] Running deadline alert job...');

  const client = await pool.connect();
  try {
    const ALERT_DAYS = [1, 3, 5, 7];

    for (const daysUntil of ALERT_DAYS) {
      // Find exam deadlines exactly N days from now (date-level comparison, IST)
      const deadlinesResult = await client.query(
        `SELECT id, exam_id, exam_name, registration_end, exam_date, keywords
         FROM exam_deadlines
         WHERE active = true
           AND registration_end::date = (NOW() AT TIME ZONE 'Asia/Kolkata' + INTERVAL '${daysUntil} days')::date`,
      );

      if (deadlinesResult.rows.length === 0) continue;

      for (const exam of deadlinesResult.rows) {
        const keywords: string[] = exam.keywords || [];
        const keywordConditions = keywords
          .map((_, i) => `up.target_exams ILIKE $${i + 1}`)
          .join(' OR ');

        if (!keywordConditions) continue;

        // Find users whose targetExams JSON string contains any of the exam keywords
        const usersResult = await client.query(
          `SELECT up.user_id
           FROM user_profiles up
           WHERE up.target_exams IS NOT NULL
             AND (${keywordConditions})
             AND up.onboarding_completed = true`,
          keywords.map((k) => `%${k}%`),
        );

        for (const userRow of usersResult.rows) {
          const userId = userRow.user_id;

          // De-duplicate: skip if already sent a notification for this exam on this deadline date
          const existingResult = await client.query(
            `SELECT id FROM user_notifications
             WHERE user_id = $1
               AND type = 'deadline_alert'
               AND title ILIKE $2
               AND created_at > NOW() - INTERVAL '8 days'`,
            [userId, `%${exam.exam_name}%`],
          );

          if (existingResult.rows.length > 0) continue;

          const deadlineDate = new Date(exam.registration_end);
          const formattedDate = deadlineDate.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });

          const timeLabel = daysLabel(daysUntil);

          await client.query(
            `INSERT INTO user_notifications
               (user_id, type, title, message, action_prompt, is_read, expires_at)
             VALUES ($1, 'deadline_alert', $2, $3, $4, false, NOW() + INTERVAL '30 days')`,
            [
              userId,
              `⏰ ${exam.exam_name} registration closes ${timeLabel}`,
              `You mentioned targeting ${exam.exam_name}. The registration deadline is ${formattedDate}. Make sure you apply before it closes — late applications are not accepted.`,
              `I need help with ${exam.exam_name} registration — what are the exact steps, required documents, and fee details?`,
            ],
          );

          console.log(`[DeadlineAlert] Notified user ${userId} about ${exam.exam_name} (${daysUntil} days)`);

          // ── Fire push notification ──────────────────────────────────────
          sendPushToUser(userId, {
            title: `⏰ ${exam.exam_name} closes ${timeLabel}`,
            body: `Registration deadline is ${formattedDate}. Apply before it's too late!`,
            data: {
              url: '/ai-chat',
              actionPrompt: `I need help with ${exam.exam_name} registration — what are the exact steps, required documents, and fee details?`,
            },
          }).catch((err) =>
            console.error(`[DeadlineAlert] Push failed for user ${userId}:`, err)
          );
        }
      }
    }

    console.log('[DeadlineAlert] Done.');
  } catch (err) {
    console.error('[DeadlineAlert] Error:', err);
  } finally {
    client.release();
  }
}

// ─── Job 2: Re-Engagement Job ─────────────────────────────────────────────────

/**
 * Runs daily at 10:00 IST.
 * Finds users who completed onboarding but haven't started a chat session
 * in the last 7 days (or ever). Creates a friendly re-engagement nudge.
 */
export async function reEngagementJob(): Promise<void> {
  if (!isProduction()) return;

  console.log('[ReEngagement] Running re-engagement job...');

  const client = await pool.connect();
  try {
    // Users who have a completed profile but no chat session in the last 7 days
    const usersResult = await client.query(
      `SELECT DISTINCT up.user_id
       FROM user_profiles up
       WHERE up.onboarding_completed = true
         AND NOT EXISTS (
           SELECT 1 FROM ai_chat_sessions acs
           WHERE acs.user_id = up.user_id
             AND acs.updated_at > NOW() - INTERVAL '7 days'
         )`,
    );

    for (const row of usersResult.rows) {
      const userId = row.user_id;

      // Don't send re-engagement if one was already sent in the last 7 days
      const existing = await client.query(
        `SELECT id FROM user_notifications
         WHERE user_id = $1
           AND type = 're_engagement'
           AND created_at > NOW() - INTERVAL '7 days'`,
        [userId],
      );

      if (existing.rows.length > 0) continue;

      await client.query(
        `INSERT INTO user_notifications
           (user_id, type, title, message, action_prompt, is_read, expires_at)
         VALUES ($1, 're_engagement', $2, $3, $4, false, NOW() + INTERVAL '7 days')`,
        [
          userId,
          '👋 How is your prep going?',
          "You haven't chatted with CareerPilot AI in a while. Ask me anything about exams, colleges, or your career path — I'm here to help!",
          'I want to give you an update on my exam preparation and get some guidance',
        ],
      );

      console.log(`[ReEngagement] Nudged user ${userId}`);

      // ── Fire push notification ────────────────────────────────────────
      sendPushToUser(userId, {
        title: '👋 How is your prep going?',
        body: "You haven't chatted with CareerPilot AI in a while. I'm here to help!",
        data: {
          url: '/ai-chat',
          actionPrompt: 'I want to give you an update on my exam preparation and get some guidance',
        },
      }).catch((err) =>
        console.error(`[ReEngagement] Push failed for user ${userId}:`, err)
      );
    }

    console.log('[ReEngagement] Done.');
  } catch (err) {
    console.error('[ReEngagement] Error:', err);
  } finally {
    client.release();
  }
}

// ─── Job 3: Cleanup Job ───────────────────────────────────────────────────────

/**
 * Runs daily at 02:00 IST.
 * Deletes notifications older than 30 days (or expired).
 */
export async function cleanupJob(): Promise<void> {
  if (!isProduction()) return;

  console.log('[NotifCleanup] Running cleanup...');

  try {
    const result = await pool.query(
      `DELETE FROM user_notifications
       WHERE created_at < NOW() - INTERVAL '30 days'
          OR (expires_at IS NOT NULL AND expires_at < NOW())`,
    );
    console.log(`[NotifCleanup] Deleted ${result.rowCount} expired notifications.`);

    // Also clean up push subscriptions not updated in 60 days (browser likely unsubscribed)
    const pushResult = await pool.query(
      `DELETE FROM push_subscriptions WHERE updated_at < NOW() - INTERVAL '60 days'`,
    );
    if ((pushResult.rowCount ?? 0) > 0) {
      console.log(`[NotifCleanup] Removed ${pushResult.rowCount} stale push subscriptions.`);
    }
  } catch (err) {
    console.error('[NotifCleanup] Error:', err);
  }
}

// ─── Register all cron jobs ───────────────────────────────────────────────────

/**
 * Call this once from src/index.ts to register all scheduled jobs.
 * All times are Asia/Kolkata (IST).
 */
export function registerCronJobs(): void {
  if (!isProduction()) {
    console.log('[Cron] Skipping cron registration — NODE_ENV is not production');
    return;
  }

  // 09:00 IST = 03:30 UTC  →  cron field: '30 3 * * *'
  cron.schedule('30 3 * * *', deadlineAlertJob, { timezone: 'Asia/Kolkata' });
  console.log('[Cron] Deadline alert job scheduled at 09:00 IST daily');

  // 10:00 IST = 04:30 UTC  →  cron field: '30 4 * * *'
  cron.schedule('30 4 * * *', reEngagementJob, { timezone: 'Asia/Kolkata' });
  console.log('[Cron] Re-engagement job scheduled at 10:00 IST daily');

  // 02:00 IST = 20:30 UTC previous day  →  cron field: '30 20 * * *'
  cron.schedule('30 20 * * *', cleanupJob, { timezone: 'Asia/Kolkata' });
  console.log('[Cron] Notification cleanup job scheduled at 02:00 IST daily');
}
