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

/**
 * Send a custom event to GA4
 * @param eventName The name of the event
 * @param eventParams Optional parameters for the event
 */
export const trackEvent = (eventName: string, eventParams?: Record<string, any>) => {
  try {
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

