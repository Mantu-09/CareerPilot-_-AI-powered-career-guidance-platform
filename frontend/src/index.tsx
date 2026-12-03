import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import './index.css';
import App from './App';
import { register as registerSW } from './serviceWorkerRegistration';
import { registerPreloaded } from './utils/preloadable';
import { isCollegeDetailPathname } from './seo/collegeSlug.shared.mjs';

const container = document.getElementById('root') as HTMLElement;

const STUDY_RESOURCE_ROUTES = new Set([
  '/tools/rank-predictor',
  '/tools/stream-selector',
  '/career-roadmaps',
  '/papers/jee-main-2024',
  '/papers/jee-advanced-2024',
  '/papers/gate-cs-2025',
  '/papers/upsc-prelims-2025',
  '/papers/neet-ug-2025',
]);

// Map of route path matchers to dynamic import loaders for code-split prerendered routes
const ROUTE_LOADERS: Array<{ match: (p: string) => boolean; key: string; load: () => Promise<any> }> = [
  { match: p => STUDY_RESOURCE_ROUTES.has(p), key: 'study-resource', load: () => import('./pages/StudyResourcePage') },
  { match: p => p === '/about', key: 'about', load: () => import('./pages/AboutPage') },
  { match: p => p === '/contact', key: 'contact', load: () => import('./pages/ContactPage') },
  { match: p => p === '/privacy' || p === '/privacy-policy', key: 'privacy', load: () => import('./pages/PrivacyPolicyPage') },
  { match: p => p === '/terms' || p === '/terms-of-service', key: 'terms', load: () => import('./pages/TermsOfServicePage') },
  { match: p => p === '/disclaimer', key: 'disclaimer', load: () => import('./pages/DisclaimerPage') },
  { match: p => p === '/cookie-policy', key: 'cookie-policy', load: () => import('./pages/CookiePolicyPage') },
  { match: p => p === '/copyright' || p === '/dmca', key: 'copyright', load: () => import('./pages/DMCAPage') },
  { match: p => p === '/feedback' || p === '/reviews', key: 'feedback', load: () => import('./pages/FeedbackPage') },
  { match: p => p === '/methodology', key: 'methodology', load: () => import('./pages/MethodologyPage') },
  { match: p => p === '/editorial-policy', key: 'editorial-policy', load: () => import('./pages/EditorialPolicyPage') },
  { match: p => p === '/corrections', key: 'corrections', load: () => import('./pages/CorrectionsPage') },
  { match: p => p === '/changelog' || p === '/roadmap', key: 'changelog', load: () => import('./pages/ChangelogPage') },
  { match: p => p === '/press', key: 'press', load: () => import('./pages/PressPage') },
  { match: p => p === '/guides', key: 'guides-index', load: () => import('./pages/guides/GuidesIndexPage') },
  { match: p => p.startsWith('/guides/category/'), key: 'guide-category', load: () => import('./pages/guides/GuideCategoryPage') },
  { match: p => p.startsWith('/guides/'), key: 'guide-article', load: () => import('./pages/guides/GuideArticlePage') },
  { match: p => p === '/papers', key: 'papers', load: () => import('./pages/PapersPage') },
  { match: p => p === '/colleges' || p === '/universities', key: 'colleges', load: () => import('./pages/CollegesPage') },
  { match: p => p === '/colleges/transparency' || p === '/colleges/data-and-methods', key: 'transparency', load: () => import('./features/college-finder/pages/TransparencyPage') },
  { match: p => p === '/colleges/predictor/methodology', key: 'predictor-methodology', load: () => import('./features/college-finder/pages/PredictorMethodologyPage') },
  { match: p => p === '/colleges/predictor', key: 'colleges-predictor', load: () => import('./features/college-finder/pages/CollegePredictorPage') },
  { match: p => p === '/colleges/management/profile-fit', key: 'colleges-profile-fit', load: () => import('./features/college-finder/pages/ManagementProfileFitPage') },
  { match: p => p === '/colleges/compare', key: 'colleges-compare', load: () => import('./features/college-finder/pages/CollegeComparePage') },
  { match: p => p === '/colleges/advisor', key: 'colleges-advisor', load: () => import('./features/college-finder/pages/AdvisorChatPage') },
  { match: p => p === '/colleges/verify', key: 'colleges-verify', load: () => import('./features/college-finder/pages/CollegeVerifyPage') },
  { match: p => p === '/colleges/counselling' || p.startsWith('/colleges/counselling/'), key: 'colleges-counselling', load: () => import('./features/college-finder/pages/CounsellingHubPage') },
  { match: p => p.startsWith('/colleges/state/'), key: 'colleges-state', load: () => import('./features/college-finder/pages/CollegeProgrammaticListingPage') },
  { match: p => isCollegeDetailPathname(p), key: 'college-detail', load: () => import('./features/college-finder/pages/CollegeDetailPage') },
  { match: p => p === '/teachers', key: 'teachers', load: () => import('./pages/TeacherSearchPage') },
  { match: p => p === '/counselors', key: 'counselors', load: () => import('./pages/CounselorSearchPage') },
  { match: p => p === '/ai-chat', key: 'ai-chat', load: () => import('./pages/AIChatPage') },
  { match: p => p === '/jobs' || p === '/internships', key: 'jobs', load: () => import('./pages/JobsPage') },
  { match: p => p === '/accommodation' || p === '/pg' || p === '/hostels', key: 'accommodation', load: () => import('./pages/accommodation').then(m => m.AccommodationSearchPage) },
  { match: p => p === '/coaching' || p === '/coaching-institutes', key: 'coaching', load: () => import('./pages/CoachingPage') },
  { match: p => p === '/home-tutors' || p === '/home-tuition', key: 'home-tutors', load: () => import('./pages/HomeTutorSearchPage') },
  { match: p => p === '/exam-calendar', key: 'exam-calendar', load: () => import('./pages/ExamCalendarPage') },
  { match: p => p === '/paper-requests', key: 'paper-requests', load: () => import('./pages/PaperRequestBoardPage') },
  { match: p => p === '/notes', key: 'notes', load: () => import('./pages/NotesPage') },
  { match: p => p === '/notes/upload', key: 'notes-upload', load: () => import('./pages/NotesUploadPage') },
  { match: p => p !== '/notes/upload' && /^\/notes\/[^/]+$/.test(p), key: 'notes-stream', load: () => import('./pages/NotesStreamPage') },
  { match: p => /^\/papers\/[^/]+$/.test(p), key: 'papers-category', load: () => import('./pages/PapersCategoryPage') },
  { match: p => p.startsWith('/exams/'), key: 'exam-hub', load: () => import('./pages/ExamHubPage') },
  { match: p => p.startsWith('/careers/'), key: 'career-hub', load: () => import('./pages/CareerHubPage') },
];

async function init() {
  const pathname = (window.location.pathname.replace(/\/+$/, '') || '/').toLowerCase();
  const matched = ROUTE_LOADERS.find(r => r.match(pathname));
  if (matched) {
    try {
      const mod = await matched.load();
      registerPreloaded(matched.key, mod.default || mod);
    } catch (e) {
      console.warn('[CareerPilot] Failed preloading chunk for', pathname, e);
    }
  }

  const appElement = (
    <React.StrictMode>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </React.StrictMode>
  );

  // Hydrate only true React-SSR DOM; static fallback HTML shells (e.g. /colleges/:slug) mount cleanly via createRoot
  const hasStaticFallback = Boolean(container?.querySelector('[data-cp-static-fallback="true"]'));
  if (container && container.hasChildNodes() && !hasStaticFallback) {
    ReactDOM.hydrateRoot(container, appElement);
  } else if (container) {
    const root = ReactDOM.createRoot(container);
    root.render(appElement);
  }
}

init();

// Register service worker for PWA offline support
// Only activates in production builds
registerSW({
  onSuccess: () => console.log('[CareerPilot] App ready for offline use.'),
  onUpdate: () => console.log('[CareerPilot] New version available — reloading.'),
});
