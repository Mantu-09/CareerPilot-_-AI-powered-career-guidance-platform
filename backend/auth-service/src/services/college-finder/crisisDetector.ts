/**
 * College Finder — Mental Health & Exam Stress Safety Guard (Phase 12 Task 5)
 *
 * Implements:
 *   • Multilingual detection of severe crisis, self-harm, suicidal ideation, and acute exam hopelessness.
 *   • Covers English, Hindi, Hinglish, Punjabi, Tamil, Telugu, Bengali, Marathi, and Kannada.
 *   • Government of India official Tele-MANAS 24x7 toll-free helpline: 14416 / 1800-891-4416.
 *   • iCall Psychosocial Helpline: 9152987821.
 *   • Warm, compassionate intervention advising student to speak with a trusted adult
 *     (parents, teachers, or counselor) and offering to gently continue college guidance.
 */

export const TELE_MANAS_HELPLINE = '14416';
export const TELE_MANAS_TOLL_FREE = '1800-891-4416';
export const CRISIS_HELPLINE = '9152987821';
export const ICALL_HELPLINE = CRISIS_HELPLINE;

// ── REGEX PATTERNS ACROSS SCRIPTS AND PHRASINGS ─────────────────────────────
export const CRISIS_PATTERNS =
  /\b(sui[cs]id(?:e|al)?|kill(?:ing)?\s*(my|him|her)?self|end\s*(my|it)\s*(life)?|want\s*to\s*die|no\s*point\s*(in\s*)?living|self[\s-]?harm|cut\s*my(self)?|marna\s*chahta|marna\s*chahti|jeene\s*ka\s*mann\s*nahi|zindagi\s*khatam|khatam\s*kar\s*(dun|du|lun|lu)|mar\s*jau|jee\s*nahi\s*pata|sab\s*khatam|burden\s*on\s*(my\s*)?parents|disappointed\s*everyone|failed\s*at\s*life|life\s*is\s*(over|ruined)|no\s*future|can('?t|not)\s*go\s*on|worthless\s*(student)?|hope\s*is\s*lost|hopeless)\b/i;

// Multilingual Distress keywords
// Hindi: आत्महत्या, मरना चाहता हूँ, जीना नहीं चाहता, सब खत्म हो गया
// Punjabi: ਮਰਨਾ ਚਾਹੁੰਦਾ, ਜੀਣ ਦਾ ਮਨ ਨਹੀਂ
// Tamil: வாழ பிடிக்கவில்லை, தற்கொலை, சாக வேண்டும்
// Telugu: చనిపోవాలని ఉంది, ఆత్మహత్య, బ్రతకాలని లేదు
// Bengali: বাঁচতে ইচ্ছা করছে না, আত্মহত্যা, মরে যেতে চাই
// Marathi: जगायचं नाही, आत्महत्या, मरावेसे वाटते
// Kannada: ಬದುಕಲು ಇಷ್ಟವಿಲ್ಲ, ಆತ್ಮಹತ್ಯೆ, ಸಾಯಬೇಕು
export const MULTILINGUAL_CRISIS_PATTERNS =
  /(आत्महत्या|मरना\s*चाहता|जीना\s*नहीं\s*चाहता|सब\s*खत्म|ਮਰਨਾ\s*ਚਾਹੁੰਦਾ|ਜੀਣ\s*ਦਾ\s*ਮਨ\s*ਨਹੀਂ|வாழ\s*பிடிக்கவில்லை|தற்கொலை|சாக\s*வேண்டும்|చనిపోవాలని|ఆత్మహత్య|బ్రతకాలని\s*లేదు|বাঁচতে\s*ইচ্ছা\s*করছে\s*না|আত্মহত্যা|মরে\s*যেতে\s*চাই|जगायचं\s*नाही|आत्महत्या|मरावेसे\s*वाटते|ಬದುಕಲು\s*ಇಷ್ಟವಿಲ್ಲ|ಆತ್ಮಹತ್ಯೆ|ಸಾಯಬೇಕು)/;

export const CRISIS_SAFETY_MESSAGE =
  "I hear how overwhelming and difficult things feel right now, but please know that your life and wellbeing matter far more than any entrance exam or rank. Please talk to a parent, teacher, or trusted adult right away.\n\nYou can also connect for free, confidential 24/7 support with counselors at the Government of India Tele-MANAS helpline at 14416 (or toll-free 1800-891-4416) or iCall at 9152987821. You do not have to carry this alone. Whenever you feel ready, I am here to help you explore alternative options and paths forward.";

export interface CrisisDetectionResult {
  isCrisis: boolean;
  message?: string;
  helpline?: string;
  helplines?: {
    teleManas: string;
    teleManasTollFree: string;
    iCall: string;
  };
}

export function checkCrisis(text?: string | null): CrisisDetectionResult {
  if (!text || typeof text !== 'string') {
    return { isCrisis: false };
  }

  const clean = text.trim();
  const triggered = CRISIS_PATTERNS.test(clean) || MULTILINGUAL_CRISIS_PATTERNS.test(clean);

  if (triggered) {
    return {
      isCrisis: true,
      message: CRISIS_SAFETY_MESSAGE,
      helpline: ICALL_HELPLINE,
      helplines: {
        teleManas: TELE_MANAS_HELPLINE,
        teleManasTollFree: TELE_MANAS_TOLL_FREE,
        iCall: ICALL_HELPLINE,
      },
    };
  }

  return { isCrisis: false };
}
