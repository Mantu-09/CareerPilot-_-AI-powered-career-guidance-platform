/**
 * examCalendar.ts
 * Backwards-compatible adapter backed by single source of truth `examOfficialRegistry.ts`.
 */

import { OFFICIAL_EXAM_REGISTRY, ExamVerificationStatus, getEffectiveVerificationStatus } from '../content/exams/examOfficialRegistry';

export interface ExamEvent {
  id: string;
  name: string;
  shortName: string;
  category: 'competitive' | 'school' | 'college';
  mode: 'online' | 'offline' | 'hybrid';
  website?: string;
  description: string;
  color: string;
  icon: string;
  tags: string[];
  guideSlug?: string;
  scheduleSummary?: string;
  verificationStatus?: ExamVerificationStatus;
}

export const EXAM_CALENDAR: ExamEvent[] = OFFICIAL_EXAM_REGISTRY.map((item) => ({
  id: item.id,
  name: item.name,
  shortName: item.shortName,
  category: item.widgetBucket,
  mode: item.mode,
  website: item.officialUrl,
  description: item.description,
  color: item.widgetBgColor,
  icon: item.icon,
  tags: item.tags,
  guideSlug: item.guideSlug,
  scheduleSummary: item.verifiedScheduleSummary,
  verificationStatus: getEffectiveVerificationStatus(item),
}));
