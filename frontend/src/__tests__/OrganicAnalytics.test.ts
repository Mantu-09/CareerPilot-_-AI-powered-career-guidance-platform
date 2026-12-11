// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  trackExamHubViewed,
  trackResourceDiscovered,
  trackRankPredictorUsed,
  trackCollegePredictorUsed,
  trackStudyPlanCreated,
  trackCounselorDiscovery,
  trackAICareerChatStarted,
} from '../utils/analytics';

describe('Organic Student Conversion & Funnel Analytics (Consent & Zero-PII)', () => {
  let gtagCalls: any[] = [];

  beforeEach(() => {
    gtagCalls = [];
    localStorage.clear();
    (window as any).gtag = (...args: any[]) => gtagCalls.push(args);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('blocks all organic conversion events when consent is unset or essential-only', () => {
    trackExamHubViewed('gate', 'Engineering');
    trackResourceDiscovered('guide', 'fresher-resume-guide-india');
    trackRankPredictorUsed('JEE-Main');
    trackCollegePredictorUsed('NEET-UG');
    trackStudyPlanCreated('exam_2027');
    trackCounselorDiscovery('Engineering');
    trackAICareerChatStarted('hero_cta');
    expect(gtagCalls).toHaveLength(0);

    localStorage.setItem('careerpilot_cookie_consent', 'essential');
    trackExamHubViewed('gate', 'Engineering');
    trackAICareerChatStarted('hero_cta');
    expect(gtagCalls).toHaveLength(0);
  });

  it('fires clean zero-PII events after explicit cookie consent acceptance', () => {
    localStorage.setItem('careerpilot_cookie_consent', 'accepted');
    trackExamHubViewed('cmat', 'Management');
    trackResourceDiscovered('paper', 'jee-main-2024');
    trackRankPredictorUsed('JEE-Main');
    trackCollegePredictorUsed('MHT-CET');
    trackStudyPlanCreated('board_exam');
    trackCounselorDiscovery('Management');
    trackAICareerChatStarted('exam_hub');

    expect(gtagCalls).toHaveLength(7);
    expect(gtagCalls[0]).toEqual(['event', 'exam_hub_viewed', { exam_slug: 'cmat', exam_category: 'Management' }]);
    expect(gtagCalls[3]).toEqual(['event', 'college_predictor_used', { exam_name: 'MHT-CET' }]);

    // Verify no PII fields are emitted in any event payload
    for (const [, , params] of gtagCalls) {
      const json = JSON.stringify(params);
      expect(json).not.toMatch(/@|phone|mobile|roll|aadhaar|score|rank_number/i);
    }
  });
});
