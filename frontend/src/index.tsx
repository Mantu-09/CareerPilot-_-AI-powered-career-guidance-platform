import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import './index.css';
import App from './App';
import { register as registerSW } from './serviceWorkerRegistration';
import { registerPreloaded } from './utils/preloadable';

const container = document.getElementById('root') as HTMLElement;

// Map of route path matchers to dynamic import loaders for code-split prerendered routes
const ROUTE_LOADERS: Array<{ match: (p: string) => boolean; key: string; load: () => Promise<any> }> = [
  { match: p => p === '/jobs' || p === '/internships' || p === '/careers', key: 'jobs', load: () => import('./pages/JobsPage') },
  { match: p => p === '/accommodation' || p === '/pg' || p === '/hostels', key: 'accommodation', load: () => import('./pages/accommodation').then(m => m.AccommodationSearchPage) },
  { match: p => p === '/coaching' || p === '/coaching-institutes', key: 'coaching', load: () => import('./pages/CoachingPage') },
  { match: p => p === '/home-tutors' || p === '/home-tuition', key: 'home-tutors', load: () => import('./pages/HomeTutorSearchPage') },
  { match: p => p === '/exam-calendar', key: 'exam-calendar', load: () => import('./pages/ExamCalendarPage') },
  { match: p => p === '/paper-requests', key: 'paper-requests', load: () => import('./pages/PaperRequestBoardPage') },
  { match: p => p === '/notes', key: 'notes', load: () => import('./pages/NotesPage') },
  { match: p => p.startsWith('/notes/'), key: 'notes-stream', load: () => import('./pages/NotesStreamPage') },
  { match: p => p.startsWith('/papers/'), key: 'papers-category', load: () => import('./pages/PapersCategoryPage') },
  { match: p => p.startsWith('/exams/'), key: 'exam-hub', load: () => import('./pages/ExamHubPage') },
];

async function init() {
  const pathname = window.location.pathname.replace(/\/$/, '') || '/';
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

  // Hydrate server-prerendered DOM if present to prevent layout shift and full remount
  if (container && container.hasChildNodes()) {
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
