import React from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { PassThrough } from 'stream';
import { StaticRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import { HelmetProvider } from 'react-helmet-async';
import { AuthContext } from './context/AuthContext';
import ThemeContext from './context/ThemeContext';
import { CompareProvider } from './features/college-finder/context/CompareContext';

import { getPublishedGuides } from './content/guides';
import GuidesIndexPage from './pages/guides/GuidesIndexPage';
import GuideCategoryPage from './pages/guides/GuideCategoryPage';
import GuideArticlePage from './pages/guides/GuideArticlePage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfServicePage from './pages/TermsOfServicePage';
import DisclaimerPage from './pages/DisclaimerPage';
import CookiePolicyPage from './pages/CookiePolicyPage';
import DMCAPage from './pages/DMCAPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import MethodologyPage from './pages/MethodologyPage';
import EditorialPolicyPage from './pages/EditorialPolicyPage';
import CorrectionsPage from './pages/CorrectionsPage';
import ChangelogPage from './pages/ChangelogPage';
import PressPage from './pages/PressPage';
import FeedbackPage from './pages/FeedbackPage';
import ExamCalendarPage from './pages/ExamCalendarPage';
import NotesPage from './pages/NotesPage';
import NotesUploadPage from './pages/NotesUploadPage';
import HomePage from './pages/HomePage';
import PapersPage from './pages/PapersPage';
import JobsPage from './pages/JobsPage';
import CoachingPage from './pages/CoachingPage';
import HomeTutorSearchPage from './pages/HomeTutorSearchPage';
import { AccommodationSearchPage } from './pages/accommodation';
import PaperRequestBoardPage from './pages/PaperRequestBoardPage';
import CollegesPage from './pages/CollegesPage';
import TeacherSearchPage from './pages/TeacherSearchPage';
import CounselorSearchPage from './pages/CounselorSearchPage';
import PapersCategoryPage from './pages/PapersCategoryPage';
import NotesStreamPage from './pages/NotesStreamPage';
import ExamHubPage from './pages/ExamHubPage';
import CareerHubPage from './pages/CareerHubPage';
import StudyResourcePage from './pages/StudyResourcePage';
import AIChatPage from './pages/AIChatPage';
import TransparencyPage from './features/college-finder/pages/TransparencyPage';
import PredictorMethodologyPage from './features/college-finder/pages/PredictorMethodologyPage';
import CollegePredictorPage from './features/college-finder/pages/CollegePredictorPage';
import ManagementProfileFitPage from './features/college-finder/pages/ManagementProfileFitPage';
import CollegeComparePage from './features/college-finder/pages/CollegeComparePage';
import AdvisorChatPage from './features/college-finder/pages/AdvisorChatPage';
import CollegeVerifyPage from './features/college-finder/pages/CollegeVerifyPage';
import CounsellingHubPage from './features/college-finder/pages/CounsellingHubPage';
import CollegeProgrammaticListingPage from './features/college-finder/pages/CollegeProgrammaticListingPage';
import studyResources from './content/studyResources.json';
import { slugifyGuideCategory } from './seo/guideCategorySlug.shared.mjs';

const mockThemeValue: any = {
  theme: 'light',
  toggleTheme: () => {},
  setTheme: () => {},
  isDark: false,
};

const mockAuthValue: any = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  login: async () => ({ success: false }),
  logout: () => {},
  register: async () => ({ success: false }),
  updateProfile: async () => ({ success: false }),
  clearError: () => {},
  checkAuth: async () => {},
  error: null,
};

async function ensureSsrExamHubs() {
  if (!(globalThis as unknown as { __CP_SSR_EXAM_HUBS__?: unknown }).__CP_SSR_EXAM_HUBS__) {
    const { EXAM_HUBS } = await import('./content/exams/examHubData');
    (globalThis as unknown as { __CP_SSR_EXAM_HUBS__?: unknown }).__CP_SSR_EXAM_HUBS__ = EXAM_HUBS;
  }
  return (globalThis as unknown as { __CP_SSR_EXAM_HUBS__: Record<string, unknown> }).__CP_SSR_EXAM_HUBS__;
}

export async function getExamHubJsonForPath(routePath: string): Promise<string | null> {
  if (!routePath.startsWith('/exams/')) return null;
  const slug = routePath.split('/')[2]?.toLowerCase().trim();
  if (!slug) return null;
  const hubs = await ensureSsrExamHubs();
  const data = hubs[slug];
  return data ? JSON.stringify(data) : null;
}

async function renderPath(urlPath: string): Promise<string> {
  if (urlPath.startsWith('/exams/')) {
    await ensureSsrExamHubs();
  }
  return new Promise((resolve, reject) => {
    const writable = new PassThrough();
    let html = '';
    writable.on('data', chunk => html += chunk.toString('utf8'));
    writable.on('end', () => resolve(html));
    writable.on('error', reject);

    const helmetContext: Record<string, unknown> = {};

    const element = React.createElement(
      HelmetProvider,
      { context: helmetContext },
      React.createElement(
        ThemeContext.Provider,
        { value: mockThemeValue },
        React.createElement(
          AuthContext.Provider,
          { value: mockAuthValue },
          React.createElement(
            CompareProvider,
            null,
            React.createElement(
              StaticRouter,
              { location: urlPath },
              React.createElement(
                AppLayout,
                null,
                React.createElement(
                  Routes,
                  null,
                  React.createElement(Route, { path: '/', element: React.createElement(HomePage) }),
                  React.createElement(Route, { path: '/guides', element: React.createElement(GuidesIndexPage) }),
                  React.createElement(Route, { path: '/guides/category/:categorySlug', element: React.createElement(GuideCategoryPage) }),
                  React.createElement(Route, { path: '/guides/:slug', element: React.createElement(GuideArticlePage) }),
                  React.createElement(Route, { path: '/privacy-policy', element: React.createElement(PrivacyPolicyPage) }),
                  React.createElement(Route, { path: '/privacy', element: React.createElement(PrivacyPolicyPage) }),
                  React.createElement(Route, { path: '/terms', element: React.createElement(TermsOfServicePage) }),
                  React.createElement(Route, { path: '/disclaimer', element: React.createElement(DisclaimerPage) }),
                  React.createElement(Route, { path: '/cookie-policy', element: React.createElement(CookiePolicyPage) }),
                  React.createElement(Route, { path: '/copyright', element: React.createElement(DMCAPage) }),
                  React.createElement(Route, { path: '/about', element: React.createElement(AboutPage) }),
                  React.createElement(Route, { path: '/contact', element: React.createElement(ContactPage) }),
                  React.createElement(Route, { path: '/methodology', element: React.createElement(MethodologyPage) }),
                  React.createElement(Route, { path: '/editorial-policy', element: React.createElement(EditorialPolicyPage) }),
                  React.createElement(Route, { path: '/corrections', element: React.createElement(CorrectionsPage) }),
                  React.createElement(Route, { path: '/changelog', element: React.createElement(ChangelogPage) }),
                  React.createElement(Route, { path: '/roadmap', element: React.createElement(ChangelogPage) }),
                  React.createElement(Route, { path: '/press', element: React.createElement(PressPage) }),
                  React.createElement(Route, { path: '/feedback', element: React.createElement(FeedbackPage) }),
                  React.createElement(Route, { path: '/exam-calendar', element: React.createElement(ExamCalendarPage) }),
                  React.createElement(Route, { path: '/exams/:slug', element: React.createElement(ExamHubPage) }),
                  React.createElement(Route, { path: '/careers/:slug', element: React.createElement(CareerHubPage) }),
                  React.createElement(Route, { path: '/ai-chat', element: React.createElement(AIChatPage) }),
                  React.createElement(Route, { path: '/notes', element: React.createElement(NotesPage) }),
                  React.createElement(Route, { path: '/notes/upload', element: React.createElement(NotesUploadPage) }),
                  React.createElement(Route, { path: '/papers', element: React.createElement(PapersPage) }),
                  React.createElement(Route, { path: '/jobs', element: React.createElement(JobsPage) }),
                  React.createElement(Route, { path: '/coaching', element: React.createElement(CoachingPage) }),
                  React.createElement(Route, { path: '/home-tutors', element: React.createElement(HomeTutorSearchPage) }),
                  React.createElement(Route, { path: '/accommodation', element: React.createElement(AccommodationSearchPage) }),
                  React.createElement(Route, { path: '/paper-requests', element: React.createElement(PaperRequestBoardPage) }),
                  React.createElement(Route, { path: '/colleges', element: React.createElement(CollegesPage) }),
                  React.createElement(Route, { path: '/colleges/data-and-methods', element: React.createElement(TransparencyPage) }),
                  React.createElement(Route, { path: '/colleges/transparency', element: React.createElement(TransparencyPage) }),
                  React.createElement(Route, { path: '/colleges/predictor/methodology', element: React.createElement(PredictorMethodologyPage) }),
                  React.createElement(Route, { path: '/colleges/predictor', element: React.createElement(CollegePredictorPage) }),
                  React.createElement(Route, { path: '/colleges/management/profile-fit', element: React.createElement(ManagementProfileFitPage) }),
                  React.createElement(Route, { path: '/colleges/compare', element: React.createElement(CollegeComparePage) }),
                  React.createElement(Route, { path: '/colleges/advisor', element: React.createElement(AdvisorChatPage) }),
                  React.createElement(Route, { path: '/colleges/verify', element: React.createElement(CollegeVerifyPage) }),
                  React.createElement(Route, { path: '/colleges/counselling', element: React.createElement(CounsellingHubPage) }),
                  React.createElement(Route, { path: '/colleges/counselling/:system', element: React.createElement(CounsellingHubPage) }),
                  React.createElement(Route, { path: '/colleges/state/:state', element: React.createElement(CollegeProgrammaticListingPage) }),
                  React.createElement(Route, { path: '/colleges/state/:state/:stream', element: React.createElement(CollegeProgrammaticListingPage) }),
                  React.createElement(Route, { path: '/teachers', element: React.createElement(TeacherSearchPage) }),
                  React.createElement(Route, { path: '/counselors', element: React.createElement(CounselorSearchPage) }),
                  React.createElement(Route, { path: '/papers/:category', element: React.createElement(PapersCategoryPage) }),
                  React.createElement(Route, { path: '/tools/rank-predictor', element: React.createElement(StudyResourcePage) }),
                  React.createElement(Route, { path: '/tools/stream-selector', element: React.createElement(StudyResourcePage) }),
                  React.createElement(Route, { path: '/career-roadmaps', element: React.createElement(StudyResourcePage) }),
                  React.createElement(Route, { path: '/papers/jee-main-2024', element: React.createElement(StudyResourcePage) }),
                  React.createElement(Route, { path: '/papers/jee-advanced-2024', element: React.createElement(StudyResourcePage) }),
                  React.createElement(Route, { path: '/papers/gate-cs-2025', element: React.createElement(StudyResourcePage) }),
                  React.createElement(Route, { path: '/papers/upsc-prelims-2025', element: React.createElement(StudyResourcePage) }),
                  React.createElement(Route, { path: '/papers/neet-ug-2025', element: React.createElement(StudyResourcePage) }),
                  React.createElement(Route, { path: '/notes/:slug', element: React.createElement(NotesStreamPage) })
                )
              )
            )
          )
        )
      )
    );

    const { pipe } = renderToPipeableStream(element, {
      onAllReady() {
        pipe(writable);
      },
      onError(err: unknown) {
        reject(err);
      }
    });
  });
}

export interface RenderedPage {
  path: string;
  bodyHtml: string;
}

export async function renderAllPages(): Promise<RenderedPage[]> {
  const published = getPublishedGuides();

  const pages: RenderedPage[] = [
    { path: '/', bodyHtml: await renderPath('/') },
    { path: '/guides', bodyHtml: await renderPath('/guides') },
    { path: '/privacy-policy', bodyHtml: await renderPath('/privacy-policy') },
    { path: '/privacy', bodyHtml: await renderPath('/privacy') },
    { path: '/terms', bodyHtml: await renderPath('/terms') },
    { path: '/disclaimer', bodyHtml: await renderPath('/disclaimer') },
    { path: '/cookie-policy', bodyHtml: await renderPath('/cookie-policy') },
    { path: '/copyright', bodyHtml: await renderPath('/copyright') },
    { path: '/about', bodyHtml: await renderPath('/about') },
    { path: '/contact', bodyHtml: await renderPath('/contact') },
    { path: '/methodology', bodyHtml: await renderPath('/methodology') },
    { path: '/editorial-policy', bodyHtml: await renderPath('/editorial-policy') },
    { path: '/corrections', bodyHtml: await renderPath('/corrections') },
    { path: '/changelog', bodyHtml: await renderPath('/changelog') },
    { path: '/press', bodyHtml: await renderPath('/press') },
    { path: '/feedback', bodyHtml: await renderPath('/feedback') },
    { path: '/ai-chat', bodyHtml: await renderPath('/ai-chat') },
    { path: '/exam-calendar', bodyHtml: await renderPath('/exam-calendar') },
    { path: '/exams/jee-main', bodyHtml: await renderPath('/exams/jee-main') },
    { path: '/exams/neet-ug', bodyHtml: await renderPath('/exams/neet-ug') },
    { path: '/exams/gate', bodyHtml: await renderPath('/exams/gate') },
    { path: '/exams/cat', bodyHtml: await renderPath('/exams/cat') },
    { path: '/exams/upsc-cse', bodyHtml: await renderPath('/exams/upsc-cse') },
    { path: '/exams/jee-advanced', bodyHtml: await renderPath('/exams/jee-advanced') },
    { path: '/exams/cuet-ug', bodyHtml: await renderPath('/exams/cuet-ug') },
    { path: '/exams/clat', bodyHtml: await renderPath('/exams/clat') },
    { path: '/exams/bitsat', bodyHtml: await renderPath('/exams/bitsat') },
    { path: '/exams/wbjee', bodyHtml: await renderPath('/exams/wbjee') },
    { path: '/exams/cuet-pg', bodyHtml: await renderPath('/exams/cuet-pg') },
    { path: '/exams/mht-cet', bodyHtml: await renderPath('/exams/mht-cet') },
    { path: '/exams/viteee', bodyHtml: await renderPath('/exams/viteee') },
    { path: '/exams/xat', bodyHtml: await renderPath('/exams/xat') },
    { path: '/exams/cbse-boards', bodyHtml: await renderPath('/exams/cbse-boards') },
    { path: '/exams/comedk', bodyHtml: await renderPath('/exams/comedk') },
    { path: '/exams/iit-jam', bodyHtml: await renderPath('/exams/iit-jam') },
    { path: '/exams/cmat', bodyHtml: await renderPath('/exams/cmat') },
    { path: '/exams/ailet', bodyHtml: await renderPath('/exams/ailet') },
    { path: '/careers/software-engineer', bodyHtml: await renderPath('/careers/software-engineer') },
    { path: '/careers/data-scientist', bodyHtml: await renderPath('/careers/data-scientist') },
    { path: '/careers/doctor', bodyHtml: await renderPath('/careers/doctor') },
    { path: '/careers/civil-services', bodyHtml: await renderPath('/careers/civil-services') },
    { path: '/careers/chartered-accountant', bodyHtml: await renderPath('/careers/chartered-accountant') },
    { path: '/careers/commercial-lawyer', bodyHtml: await renderPath('/careers/commercial-lawyer') },
    { path: '/notes', bodyHtml: await renderPath('/notes') },
    { path: '/notes/upload', bodyHtml: await renderPath('/notes/upload') },
    { path: '/papers', bodyHtml: await renderPath('/papers') },
    { path: '/jobs', bodyHtml: await renderPath('/jobs') },
    { path: '/coaching', bodyHtml: await renderPath('/coaching') },
    { path: '/home-tutors', bodyHtml: await renderPath('/home-tutors') },
    { path: '/accommodation', bodyHtml: await renderPath('/accommodation') },
    { path: '/paper-requests', bodyHtml: await renderPath('/paper-requests') },
    { path: '/colleges', bodyHtml: await renderPath('/colleges') },
    { path: '/colleges/data-and-methods', bodyHtml: await renderPath('/colleges/data-and-methods') },
    { path: '/colleges/transparency', bodyHtml: await renderPath('/colleges/transparency') },
    { path: '/colleges/predictor/methodology', bodyHtml: await renderPath('/colleges/predictor/methodology') },
    { path: '/colleges/predictor', bodyHtml: await renderPath('/colleges/predictor') },
    { path: '/colleges/management/profile-fit', bodyHtml: await renderPath('/colleges/management/profile-fit') },
    { path: '/colleges/compare', bodyHtml: await renderPath('/colleges/compare') },
    { path: '/colleges/advisor', bodyHtml: await renderPath('/colleges/advisor') },
    { path: '/colleges/verify', bodyHtml: await renderPath('/colleges/verify') },
    { path: '/colleges/counselling', bodyHtml: await renderPath('/colleges/counselling') },
    { path: '/colleges/state/maharashtra', bodyHtml: await renderPath('/colleges/state/maharashtra') },
    { path: '/colleges/state/karnataka', bodyHtml: await renderPath('/colleges/state/karnataka') },
    { path: '/colleges/state/delhi', bodyHtml: await renderPath('/colleges/state/delhi') },
    { path: '/teachers', bodyHtml: await renderPath('/teachers') },
    { path: '/counselors', bodyHtml: await renderPath('/counselors') },
    ...await Promise.all(
      (studyResources as Array<{ path: string }>).map(async (item) => ({
        path: item.path,
        bodyHtml: await renderPath(item.path),
      }))
    ),
  ];

  for (const guide of published) {
    pages.push({
      path: `/guides/${guide.frontmatter.slug}`,
      bodyHtml: await renderPath(`/guides/${guide.frontmatter.slug}`)
    });
  }

  const categoryNames = Array.from(new Set(published.map(g => g.frontmatter.category)));
  for (const cat of categoryNames) {
    const catSlug = slugifyGuideCategory(cat);
    pages.push({
      path: `/guides/category/${catSlug}`,
      bodyHtml: await renderPath(`/guides/category/${catSlug}`)
    });
  }

  const paperCats = ['school', 'college', 'competitive', 'cat', 'clat', 'cuet', 'gate', 'jee', 'neet', 'ssc', 'upsc'];
  for (const c of paperCats) {
    pages.push({ path: `/papers/${c}`, bodyHtml: await renderPath(`/papers/${c}`) });
  }

  const noteStreams = ['cbse', 'gate', 'jee', 'neet', 'upsc'];
  for (const s of noteStreams) {
    pages.push({ path: `/notes/${s}`, bodyHtml: await renderPath(`/notes/${s}`) });
  }

  return pages;
}

export { getSEOMetadata } from './seo/metadata/seoConfig';
