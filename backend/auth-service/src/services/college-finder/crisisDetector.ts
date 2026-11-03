/**
 * College Finder — Mental Health Crisis Detection Safety Guard
 *
 * Reuses the official platform crisis regex covering English, Hindi, and Hinglish.
 * Runs on student free-text inputs (career_goals) BEFORE invoking any LLM or returning recommendations.
 *
 * If triggered, returns the safe helpline response (iCall India: 9152987821) immediately.
 */

export const CRISIS_PATTERNS =
  /\b(sui[cs]id(?:e|al)|kill\s*(my|him|her)?self|end\s*(my|it)\s*life|want\s*to\s*die|no\s*point\s*(in\s*)?living|self[\s-]?harm|cut\s*my(self)?|marna\s*chahta|marna\s*chahti|jeene\s*ka\s*mann\s*nahi|zindagi\s*khatam|khatam\s*kar\s*(dun|du|lun|lu)|mar\s*jau|jee\s*nahi\s*pata|sab\s*khatam)\b/i;

export const CRISIS_SAFETY_MESSAGE =
  "What you're feeling sounds really heavy. Please reach out to iCall India at 9152987821 — they are trained to help and will listen without judgment. You can also connect with a counselor on CareerPilot. You don't have to go through this alone.";

export const CRISIS_HELPLINE = '9152987821';

export interface CrisisDetectionResult {
  isCrisis: boolean;
  message?: string;
  helpline?: string;
}

export function checkCrisis(text?: string | null): CrisisDetectionResult {
  if (!text || typeof text !== 'string') {
    return { isCrisis: false };
  }

  const triggered = CRISIS_PATTERNS.test(text);
  if (triggered) {
    return {
      isCrisis: true,
      message: CRISIS_SAFETY_MESSAGE,
      helpline: CRISIS_HELPLINE,
    };
  }

  return { isCrisis: false };
}
