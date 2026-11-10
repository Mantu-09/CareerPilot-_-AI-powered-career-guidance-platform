/**
 * College Finder — Counselling Alert Service (Phase 5 Task 6)
 *
 * Manages deadline alerts for counselling milestones (registration, choice locking, reporting, last dates).
 *
 * Rules & Architecture Decisions:
 *   1. Delivery Channels: Email and Web Push (opt-in via VAPID standard).
 *   2. WhatsApp Decision: REJECTED / DEFERRED.
 *      Reasoning: Meta WhatsApp Business API requires verified Business Manager,
 *      pre-approved message templates, and carries per-conversation billing charges
 *      (~₹0.80 to ₹1.20 in India). Email and Web Push have 0 marginal cost, no third-party
 *      commercial dependencies, and preserve student privacy under DPDP.
 *   3. Offsets: Triggered at 3 days, 1 day, and 3 hours prior to key deadlines.
 *   4. Fake Clock Harness: Fully mockable clock for deterministic automated testing.
 */

export type AlertOffset = '3_days' | '1_day' | '3_hours';
export type AlertChannel = 'email' | 'web_push' | 'both';

export interface AlertCalculation {
  offset: AlertOffset;
  scheduledFor: Date;
  targetDeadline: Date;
  label: string;
}

export const ALERT_OFFSET_MS: Record<AlertOffset, number> = {
  '3_days': 3 * 24 * 3600 * 1000,
  '1_day': 1 * 24 * 3600 * 1000,
  '3_hours': 3 * 3600 * 1000,
};

/**
 * Calculates scheduled alert timestamps for a deadline date.
 */
export function calculateAlertTimestamps(deadline: Date): AlertCalculation[] {
  const dTime = deadline.getTime();
  const offsets: AlertOffset[] = ['3_days', '1_day', '3_hours'];

  return offsets.map(offset => {
    const scheduledTime = dTime - ALERT_OFFSET_MS[offset];
    return {
      offset,
      scheduledFor: new Date(scheduledTime),
      targetDeadline: deadline,
      label: `${offset.replace('_', ' ')} before deadline`,
    };
  });
}

/**
 * Checks which alerts are due for delivery relative to a given clock time.
 */
export function filterDueAlerts<T extends { scheduledFor: Date | string; isDelivered: boolean }>(
  alerts: T[],
  clockTime: Date,
): T[] {
  const t = clockTime.getTime();
  return alerts.filter(a => {
    if (a.isDelivered) return false;
    const sched = new Date(a.scheduledFor).getTime();
    return sched <= t;
  });
}

/**
 * Fake Clock Test Harness:
 * Simulates the passage of time over a timeline of counselling events and records
 * all fired alerts to verify scheduling correctness.
 */
export interface FakeClockAlertRecord {
  simulatedTime: string;
  eventId: string;
  examCode: string;
  eventType: string;
  offset: AlertOffset;
  timeRemainingMs: number;
}

export function simulateTimelineAlerts(
  events: Array<{
    id: string;
    examCode: string;
    eventType: string;
    startsAt: Date | string | null;
    endsAt: Date | string | null;
  }>,
  simulationSteps: Date[],
): FakeClockAlertRecord[] {
  const fired: FakeClockAlertRecord[] = [];
  const deliveredKeys = new Set<string>();

  // Pre-generate alert records for all events that have valid deadlines
  interface PendingAlert {
    key: string;
    eventId: string;
    examCode: string;
    eventType: string;
    offset: AlertOffset;
    scheduledFor: number;
    deadline: number;
  }

  const pending: PendingAlert[] = [];

  for (const ev of events) {
    // Primary deadline is endsAt (closing/last date), fallback to startsAt
    const deadlineVal = ev.endsAt || ev.startsAt;
    if (!deadlineVal) continue;

    const deadlineDate = new Date(deadlineVal);
    const calcs = calculateAlertTimestamps(deadlineDate);

    for (const c of calcs) {
      pending.push({
        key: `${ev.id}_${c.offset}`,
        eventId: ev.id,
        examCode: ev.examCode,
        eventType: ev.eventType,
        offset: c.offset,
        scheduledFor: c.scheduledFor.getTime(),
        deadline: deadlineDate.getTime(),
      });
    }
  }

  // Step through fake clock
  for (const clock of simulationSteps) {
    const clockTime = clock.getTime();

    for (const p of pending) {
      if (!deliveredKeys.has(p.key) && p.scheduledFor <= clockTime) {
        deliveredKeys.add(p.key);
        fired.push({
          simulatedTime: clock.toISOString(),
          eventId: p.eventId,
          examCode: p.examCode,
          eventType: p.eventType,
          offset: p.offset,
          timeRemainingMs: p.deadline - clockTime,
        });
      }
    }
  }

  return fired;
}
