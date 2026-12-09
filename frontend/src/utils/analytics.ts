/**
 * Utility functions for Google Analytics 4 tracking.
 * Safe wrapper around the global gtag function.
 */

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

// ─── UPD: User-Provided Data (GA4) ───────────────────────────────────────────
// Sends hashed first-party user data to GA4 for improved conversion matching.
// GA4/gtag auto-hashes all values with SHA-256 before transmission — no raw PII is sent.
// Call this immediately after a successful login, register, or Google sign-in.
// See: https://support.google.com/google-ads/answer/9888656
export interface UserDataPayload {
  email?: string;
  phone?: string;       // E.164 format preferred, e.g. "+911234567890"
  firstName?: string;
  lastName?: string;
}

export const COOKIE_CONSENT_KEY = 'careerpilot_cookie_consent';

/**
 * Returns true strictly when the user has explicitly accepted non-essential cookies.
 */
export const hasAcceptedCookieConsent = (): boolean => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(COOKIE_CONSENT_KEY) === 'accepted';
  } catch {
    return false;
  }
};

/**
 * Send User-Provided Data (UPD) to GA4.
 * Fixes the "URGENT: Your property is not yet receiving UPD from any source" warning.
 * Only transmits data after the user has explicitly accepted non-essential analytics cookies.
 */
export const setUserData = (userData: UserDataPayload): void => {
  try {
    if (!hasAcceptedCookieConsent()) return;
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;

    const payload: Record<string, any> = {};

    if (userData.email)     payload.email        = userData.email.trim().toLowerCase();
    if (userData.phone)     payload.phone_number = userData.phone.trim();
    if (userData.firstName || userData.lastName) {
      payload.address = {
        ...(userData.firstName ? { first_name: userData.firstName.trim().toLowerCase() } : {}),
        ...(userData.lastName  ? { last_name:  userData.lastName.trim().toLowerCase()  } : {}),
      };
    }

    if (Object.keys(payload).length === 0) return;

    // gtag('set', 'user_data') — GA4 standard UPD command (auto-hashed by gtag)
    window.gtag('set', 'user_data', payload);

    if (process.env.NODE_ENV !== 'production') {
      console.log('[GA4 UPD] user_data set:', Object.keys(payload));
    }
  } catch (error) {
    // Fail silently — analytics should never break the app
    console.error('[GA4 UPD] setUserData error:', error);
  }
};

/**
 * Clear User-Provided Data from GA4 (call on logout).
 */
export const clearUserData = (): void => {
  try {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    window.gtag('set', 'user_data', null);
  } catch { /* fail silently */ }
};

/**
 * Send a custom event to GA4
 * @param eventName The name of the event
 * @param eventParams Optional parameters for the event
 */
export const trackEvent = (eventName: string, eventParams?: Record<string, any>) => {
  try {
    if (!hasAcceptedCookieConsent()) return;
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, eventParams);
      
      // Also log in development mode
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[GA4 Event] ${eventName}`, eventParams);
      }
    }
  } catch (error) {
    // Fail silently - analytics should never break the app
    console.error('GA4 tracking error:', error);
  }
};

/**
 * Pre-defined standard events for CareerPilot
 */
export const trackCollegeSaved = (collegeId: string, collegeName: string) => {
  trackEvent('college_wishlist_save', {
    college_id: collegeId,
    college_name: collegeName
  });
};

export const trackAIChatInitiated = (topic?: string) => {
  trackEvent('ai_chat_initiated', {
    topic: topic || 'general'
  });
};

export const trackAssessmentCompleted = (score?: number) => {
  trackEvent('assessment_completed', {
    score: score || 0
  });
};

export const trackTeacherContacted = (teacherId: string, subject: string) => {
  trackEvent('teacher_contacted', {
    teacher_id: teacherId,
    subject: subject
  });
};

// --- Additional events required for complete GA4 tracking ---

export const trackSearch = (searchTerm: string, category?: string) => {
  trackEvent('search', {
    search_term: searchTerm,
    search_category: category || 'general'
  });
};

export const trackSignUp = (method: string = 'email') => {
  trackEvent('sign_up', {
    method: method
  });
};

export const trackChatbotOpen = () => {
  trackEvent('chatbot_open', {
    timestamp: new Date().toISOString()
  });
};

export const trackCollegeView = (collegeId: string, collegeName: string, state?: string) => {
  trackEvent('college_view', {
    college_id: collegeId,
    college_name: collegeName,
    state: state || 'unknown'
  });
};

export const trackPageView = (pagePath: string, pageTitle: string) => {
  trackEvent('page_view', {
    page_path: pagePath,
    page_title: pageTitle
  });
};

// ─── Organic Growth Funnel Events (Zero PII, Strictly Consent-Gated) ────────
export const trackExamHubViewed = (examSlug: string, examCategory: string) => {
  trackEvent('exam_hub_viewed', {
    exam_slug: examSlug,
    exam_category: examCategory || 'general',
  });
};

export const trackResourceDiscovered = (
  resourceType: 'paper' | 'guide' | 'note' | 'career' | 'tool',
  resourceSlug: string
) => {
  trackEvent('resource_discovered', {
    resource_type: resourceType,
    resource_slug: resourceSlug,
  });
};

export const trackRankPredictorUsed = (examType: string) => {
  trackEvent('rank_predictor_used', {
    exam_type: examType,
  });
};

export const trackCollegePredictorUsed = (examName: string) => {
  trackEvent('college_predictor_used', {
    exam_name: examName,
  });
};

export const trackStudyPlanCreated = (planCategory: string) => {
  trackEvent('study_plan_created', {
    plan_category: planCategory,
  });
};

export const trackCounselorDiscovery = (specializationFilter: string) => {
  trackEvent('counselor_discovery', {
    specialization_filter: specializationFilter || 'all',
  });
};

export const trackAICareerChatStarted = (entrySurface: string) => {
  trackEvent('ai_career_chat_started', {
    entry_surface: entrySurface || 'direct',
  });
};

