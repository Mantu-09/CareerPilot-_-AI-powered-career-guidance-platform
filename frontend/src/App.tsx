import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { CompareProvider } from './features/college-finder/context/CompareContext';
import PageLoader from './components/PageLoader';
import OfflineIndicator from './components/OfflineIndicator';
import { Toaster } from 'react-hot-toast';
// SEORouter updates <title>/<meta> on client navigation; static HTML already embeds full head metadata.
const SEORouter = lazy(() => import('./seo/components/SEORouter'));

import AppLayout from './components/layout/AppLayout';

import HomePage from './pages/HomePage';
import { createPreloadable } from './utils/preloadable';

// Code-split prerendered data routes (preloaded on matching routes before hydration)
const AboutPage = createPreloadable('about', () => import('./pages/AboutPage'));
const ContactPage = createPreloadable('contact', () => import('./pages/ContactPage'));
const PrivacyPolicyPage = createPreloadable('privacy', () => import('./pages/PrivacyPolicyPage'));
const TermsOfServicePage = createPreloadable('terms', () => import('./pages/TermsOfServicePage'));
const DisclaimerPage = createPreloadable('disclaimer', () => import('./pages/DisclaimerPage'));
const CookiePolicyPage = createPreloadable('cookie-policy', () => import('./pages/CookiePolicyPage'));
const DMCAPage = createPreloadable('copyright', () => import('./pages/DMCAPage'));
const GuidesIndexPage = createPreloadable('guides-index', () => import('./pages/guides/GuidesIndexPage'));
const GuideCategoryPage = createPreloadable('guide-category', () => import('./pages/guides/GuideCategoryPage'));
const GuideArticlePage = createPreloadable('guide-article', () => import('./pages/guides/GuideArticlePage'));
const PapersPage = createPreloadable('papers', () => import('./pages/PapersPage'));
const FeedbackPage = createPreloadable('feedback', () => import('./pages/FeedbackPage'));
const StudyResourcePage = createPreloadable('study-resource', () => import('./pages/StudyResourcePage'));
const ExamCalendarPage = createPreloadable('exam-calendar', () => import('./pages/ExamCalendarPage'));
const ExamHubPage = createPreloadable('exam-hub', () => import('./pages/ExamHubPage'));
const CareerHubPage = createPreloadable('career-hub', () => import('./pages/CareerHubPage'));
const JobsPage = createPreloadable('jobs', () => import('./pages/JobsPage'));
const NotesPage = createPreloadable('notes', () => import('./pages/NotesPage'));
const NotesStreamPage = createPreloadable('notes-stream', () => import('./pages/NotesStreamPage'));
const NotesUploadPage = createPreloadable('notes-upload', () => import('./pages/NotesUploadPage'));
const PapersCategoryPage = createPreloadable('papers-category', () => import('./pages/PapersCategoryPage'));
const CoachingPage = createPreloadable('coaching', () => import('./pages/CoachingPage'));
const HomeTutorSearchPage = createPreloadable('home-tutors', () => import('./pages/HomeTutorSearchPage'));
const PaperRequestBoardPage = createPreloadable('paper-requests', () => import('./pages/PaperRequestBoardPage'));
const AccommodationSearchPage = createPreloadable('accommodation', () =>
  import('./pages/accommodation').then((module) => ({ default: module.AccommodationSearchPage }))
);

// Lazy loaded portal / authenticated / secondary pages
const ProtectedRoute = lazy(() => import('./components/ProtectedRoute'));
const PWAInstallPrompt = lazy(() => import('./components/PWAInstallPrompt'));
const TeacherSearchPage = createPreloadable('teachers', () => import('./pages/TeacherSearchPage'));
const TeacherDetailPage = lazy(() => import('./pages/TeacherDetailPage'));
const CounselorSearchPage = createPreloadable('counselors', () => import('./pages/CounselorSearchPage'));
const CollegesPage = createPreloadable('colleges', () => import('./pages/CollegesPage'));
const CollegeDetailPage = createPreloadable('college-detail', () => import('./features/college-finder/pages/CollegeDetailPage'));
const CollegeProgrammaticListingPage = createPreloadable('colleges-state', () => import('./features/college-finder/pages/CollegeProgrammaticListingPage'));
const CollegePredictorPage = createPreloadable('colleges-predictor', () => import('./features/college-finder/pages/CollegePredictorPage'));
const ManagementProfileFitPage = createPreloadable('colleges-profile-fit', () => import('./features/college-finder/pages/ManagementProfileFitPage'));
const PredictorMethodologyPage = createPreloadable('predictor-methodology', () => import('./features/college-finder/pages/PredictorMethodologyPage'));
const AdvisorChatPage = createPreloadable('colleges-advisor', () => import('./features/college-finder/pages/AdvisorChatPage'));
const CollegeComparePage = createPreloadable('colleges-compare', () => import('./features/college-finder/pages/CollegeComparePage'));
const CollegeShortlistPage = lazy(() => import('./features/college-finder/pages/CollegeShortlistPage'));
const CollegeVerifyPage = createPreloadable('colleges-verify', () => import('./features/college-finder/pages/CollegeVerifyPage'));
const CounsellingHubPage = createPreloadable('colleges-counselling', () => import('./features/college-finder/pages/CounsellingHubPage'));
const TransparencyPage = createPreloadable('transparency', () => import('./features/college-finder/pages/TransparencyPage'));
const StudyPlannerPage = lazy(() => import('./pages/StudyPlannerPage'));
const AssessmentPage = lazy(() => import('./pages/AssessmentPage'));
const TakeAssessmentPage = lazy(() => import('./pages/TakeAssessmentPage'));
const AssessmentResultPage = lazy(() => import('./pages/AssessmentResultPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const AIChatPage = createPreloadable('ai-chat', () => import('./pages/AIChatPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ProfileCompletionPage = lazy(() => import('./pages/ProfileCompletionPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const ExamPage = lazy(() => import('./pages/ExamPage'));
const ExamResultPage = lazy(() => import('./pages/ExamResultPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const SharedRoadmapPage = lazy(() => import('./pages/SharedRoadmapPage'));
const StudyGroupCreatePage = lazy(() => import('./pages/StudyGroupCreatePage'));
const StudyGroupJoinPage = lazy(() => import('./pages/StudyGroupJoinPage'));
const StudyGroupLobbyPage = lazy(() => import('./pages/StudyGroupLobbyPage'));

// Handwritten Notes (viewers / modals remain lazy)
const NoteViewerPage = lazy(() => import('./pages/NoteViewerPage'));
const CfAdminPage = lazy(() => import('./features/college-finder/admin/CfAdminPage'));
const PropertyDetailPage = lazy(() =>
  import('./pages/accommodation').then((module) => ({ default: module.PropertyDetailPage }))
);
const MyInquiriesPage = lazy(() => import('./pages/accommodation/MyInquiriesPage'));

const RoommateOnboarding = lazy(() => import('./pages/RoommateOnboarding'));
const RoommateProfileView = lazy(() => import('./pages/RoommateProfileView'));

// Startup Credibility & Trust Pages (Phase 7)
const ChangelogPage = createPreloadable('changelog', () => import('./pages/ChangelogPage'));
const PressPage = createPreloadable('press', () => import('./pages/PressPage'));
const MethodologyPage = createPreloadable('methodology', () => import('./pages/MethodologyPage'));
const EditorialPolicyPage = createPreloadable('editorial-policy', () => import('./pages/EditorialPolicyPage'));
const CorrectionsPage = createPreloadable('corrections', () => import('./pages/CorrectionsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// RentMate Enhanced Features
const DiscoverPage = lazy(() => import('./pages/accommodation/DiscoverPage'));
const MatchesPage = lazy(() => import('./pages/accommodation/MatchesPage'));
const ConnectionRequestsPage = lazy(() => import('./pages/accommodation/ConnectionRequestsPage'));
const ChatPage = lazy(() => import('./pages/accommodation/ChatPage'));
const EditRentMateProfile = lazy(() => import('./pages/accommodation/EditRentMateProfile'));


const HomeTutorOnboarding = lazy(() => import('./pages/HomeTutorOnboarding'));
const HomeTutorProfilePage = lazy(() => import('./pages/HomeTutorProfilePage'));

const PGOwnerLayout = lazy(() =>
  import('./pages/pg-owner').then((module) => ({ default: module.PGOwnerLayout }))
);
const AdminLayout = lazy(() => import('./pages/admin').then((module) => ({ default: module.AdminLayout })));
const TeacherLayout = lazy(() =>
  import('./pages/teacher').then((module) => ({ default: module.TeacherLayout }))
);
const CounselorLayout = lazy(() =>
  import('./pages/counselor').then((module) => ({ default: module.CounselorLayout }))
);


// ── Route prefetch map (6D) ──────────────────────────────────────────────────
// On hover/touch over bottom-nav or header links we preload the page chunk,
// making navigation feel instant even on 4G.
const PREFETCH_MAP: Record<string, () => Promise<unknown>> = {
  '/':              () => Promise.resolve(),
  '/ai-chat':       () => import('./pages/AIChatPage'),
  '/exam-calendar': () => Promise.resolve(),
  '/dashboard':     () => import('./pages/DashboardPage'),
  '/profile':       () => import('./pages/ProfilePage'),
  '/colleges':      () => import('./pages/CollegesPage'),
  '/papers':        () => Promise.resolve(),
  '/teachers':      () => import('./pages/TeacherSearchPage'),
  '/counselors':    () => import('./pages/CounselorSearchPage'),
  '/study-planner': () => import('./pages/StudyPlannerPage'),
  '/assessment':    () => import('./pages/AssessmentPage'),
  '/accommodation': () => Promise.resolve(),
  '/jobs':          () => Promise.resolve(),
};

/**
 * Prefetch a page chunk by route path. Call on hover or touchstart.
 * Safe to call multiple times — dynamic import() caches after first load.
 */
export function prefetchRoute(path: string): void {
  const fn = PREFETCH_MAP[path];
  if (fn) fn().catch(() => { /* non-fatal — silently ignore network errors */ });
}


// Scoped Suspense boundary for lazy/authenticated routes only.
// Public static routes remain outside Suspense so React hydration never triggers #421.
const LazyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense fallback={<div className="min-h-[calc(100vh-160px)]" />}>{children}</Suspense>
);

// Layout is provided by AppLayout

function App() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <CompareProvider>
          <Router>
          {mounted && <Suspense fallback={null}><SEORouter /></Suspense>}
          {/* 8A — Global offline banner */}
          <OfflineIndicator />

          <AppLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/teachers" element={<TeacherSearchPage />} />
            <Route path="/teachers/:id" element={<LazyRoute><TeacherDetailPage /></LazyRoute>} />
            <Route path="/counselors" element={<CounselorSearchPage />} />
            <Route path="/colleges" element={<CollegesPage />} />
            <Route path="/colleges/state/:state" element={<CollegeProgrammaticListingPage />} />
            <Route path="/colleges/state/:state/:stream" element={<CollegeProgrammaticListingPage />} />
            <Route path="/colleges/predictor" element={<CollegePredictorPage />} />
            <Route path="/colleges/management/profile-fit" element={<ManagementProfileFitPage />} />
            <Route path="/colleges/profile-fit" element={<Navigate to="/colleges/management/profile-fit" replace />} />
            <Route path="/colleges/predictor/methodology" element={<PredictorMethodologyPage />} />
            <Route path="/colleges/advisor" element={<AdvisorChatPage />} />
            <Route path="/colleges/compare" element={<CollegeComparePage />} />
            <Route path="/colleges/shortlist" element={<LazyRoute><CollegeShortlistPage /></LazyRoute>} />
            <Route path="/colleges/verify" element={<CollegeVerifyPage />} />
            <Route path="/verify" element={<Navigate to="/colleges/verify" replace />} />
            <Route path="/colleges/counselling" element={<CounsellingHubPage />} />
            <Route path="/colleges/counselling/:system" element={<CounsellingHubPage />} />
            <Route path="/colleges/data-and-methods" element={<TransparencyPage />} />
            <Route path="/colleges/transparency" element={<TransparencyPage />} />
            <Route path="/colleges/:slug" element={<CollegeDetailPage />} />
            <Route path="/universities" element={<CollegesPage />} />
            <Route path="/study-planner" element={<LazyRoute><ProtectedRoute><StudyPlannerPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/assessment" element={<LazyRoute><ProtectedRoute><AssessmentPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/assessment/take" element={<LazyRoute><ProtectedRoute><TakeAssessmentPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/assessment/results" element={<LazyRoute><ProtectedRoute><AssessmentResultPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/ai-chat" element={<AIChatPage />} />

            {/* Public shared roadmap — no auth required */}
            <Route path="/plan/:shareId" element={<LazyRoute><SharedRoadmapPage /></LazyRoute>} />
                      <Route path="/guides" element={<GuidesIndexPage />} />
          <Route path="/guides/category/:categorySlug" element={<GuideCategoryPage />} />
          <Route path="/guides/:slug" element={<GuideArticlePage />} />
<Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsOfServicePage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
            {/* New trust pages — additive, 2A.3 / 2A.5 */}
            <Route path="/disclaimer" element={<DisclaimerPage />} />
            <Route path="/cookie-policy" element={<CookiePolicyPage />} />
            <Route path="/copyright" element={<DMCAPage />} />
            <Route path="/dmca" element={<DMCAPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/reviews" element={<FeedbackPage />} />
            {/* Startup Credibility & Freshness — Phase 7 */}
            <Route path="/changelog" element={<ChangelogPage />} />
            <Route path="/roadmap" element={<ChangelogPage />} />
            <Route path="/press" element={<PressPage />} />
            <Route path="/methodology" element={<MethodologyPage />} />
            <Route path="/editorial-policy" element={<EditorialPolicyPage />} />
            <Route path="/corrections" element={<CorrectionsPage />} />
            <Route path="/login" element={<LazyRoute><LoginPage /></LazyRoute>} />
            <Route path="/signin" element={<Navigate to="/login" replace />} />
            <Route path="/register" element={<LazyRoute><RegisterPage /></LazyRoute>} />
            <Route path="/forgot-password" element={<LazyRoute><ForgotPasswordPage /></LazyRoute>} />
            <Route path="/reset-password" element={<LazyRoute><ResetPasswordPage /></LazyRoute>} />
            <Route path="/profile" element={<LazyRoute><ProtectedRoute><ProfilePage /></ProtectedRoute></LazyRoute>} />
            <Route path="/profile/complete" element={<LazyRoute><ProtectedRoute><ProfileCompletionPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/settings" element={<LazyRoute><ProtectedRoute><SettingsPage /></ProtectedRoute></LazyRoute>} />
            
            {/* Previous Year Papers Routes */}
            <Route path="/papers" element={<PapersPage />} />
            <Route path="/papers/jee-main-2024" element={<StudyResourcePage />} />
            <Route path="/papers/jee-advanced-2024" element={<StudyResourcePage />} />
            <Route path="/papers/gate-cs-2025" element={<StudyResourcePage />} />
            <Route path="/papers/upsc-prelims-2025" element={<StudyResourcePage />} />
            <Route path="/papers/neet-ug-2025" element={<StudyResourcePage />} />
            <Route path="/papers/group/create" element={<LazyRoute><ProtectedRoute><StudyGroupCreatePage /></ProtectedRoute></LazyRoute>} />
            <Route path="/papers/group/:id" element={<LazyRoute><ProtectedRoute><StudyGroupLobbyPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/papers/exam/:attemptId" element={<LazyRoute><ProtectedRoute><ExamPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/papers/exam/:attemptId/result" element={<LazyRoute><ProtectedRoute><ExamResultPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/papers/category/engineering" element={<Navigate to="/papers/jee" replace />} />
            <Route path="/papers/category/medical" element={<Navigate to="/papers/neet" replace />} />
            <Route path="/papers/category/upsc" element={<Navigate to="/papers/upsc" replace />} />
            <Route path="/papers/category/board-exams" element={<Navigate to="/papers/school" replace />} />
            <Route path="/papers/category/commerce" element={<Navigate to="/papers/cat" replace />} />
            <Route path="/papers/category/:category" element={<Navigate to="/papers" replace />} />
            <Route path="/papers/:category" element={<PapersCategoryPage />} />

            {/* Free Tools & Study Resources — Phase 5 */}
            <Route path="/tools/rank-predictor" element={<StudyResourcePage />} />
            <Route path="/tools/stream-selector" element={<StudyResourcePage />} />
            <Route path="/career-roadmaps" element={<StudyResourcePage />} />

            {/* Student Progress Dashboard */}
            <Route path="/dashboard" element={<LazyRoute><ProtectedRoute><DashboardPage /></ProtectedRoute></LazyRoute>} />

            {/* Exam Calendar — upcoming real exam dates */}
            <Route path="/exam-calendar" element={<ExamCalendarPage />} />

            {/* Exam Hubs — High-intent non-branded authoritative landing pages */}
            <Route path="/exams" element={<Navigate to="/exam-calendar" replace />} />
            <Route path="/exams/:slug" element={<ExamHubPage />} />

            {/* Paper Request Board — students upvote papers */}
            <Route path="/paper-requests" element={<PaperRequestBoardPage />} />

            {/* Handwritten Notes Routes */}
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/notes/upload" element={<NotesUploadPage />} />
            <Route path="/notes/:slug" element={<NotesStreamPage />} />
            {/* Viewer requires auth — 401 from the API redirects to /login */}
            <Route path="/notes/:slug/:id" element={<LazyRoute><ProtectedRoute><NoteViewerPage /></ProtectedRoute></LazyRoute>} />

            {/* Study Groups — Join via invite code (public) */}
            <Route path="/join/:inviteCode" element={<LazyRoute><StudyGroupJoinPage /></LazyRoute>} />
            
            {/* Accommodation/PG Finder Routes */}
            <Route path="/accommodation" element={<AccommodationSearchPage />} />
            <Route path="/accommodation/my-inquiries" element={<LazyRoute><ProtectedRoute><MyInquiriesPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/accommodation/:id" element={<LazyRoute><PropertyDetailPage /></LazyRoute>} />
            <Route path="/pg" element={<AccommodationSearchPage />} />
            <Route path="/pg/:id" element={<PropertyDetailPage />} />
            <Route path="/hostels" element={<AccommodationSearchPage />} />
            
            {/* Find Roommate - legacy routes redirect to new RentMate Enhanced pages */}
            <Route path="/roommates" element={<Navigate to="/rentmate/discover" replace />} />
            <Route path="/roommate/search" element={<Navigate to="/rentmate/discover" replace />} />
            <Route path="/roommate/matches" element={<Navigate to="/rentmate/matches" replace />} />
            <Route path="/roommate/onboarding" element={<LazyRoute><ProtectedRoute><RoommateOnboarding /></ProtectedRoute></LazyRoute>} />
            <Route path="/roommate/my-profile" element={<LazyRoute><ProtectedRoute><RoommateProfileView /></ProtectedRoute></LazyRoute>} />
            <Route path="/roommate/profile/:id" element={<LazyRoute><ProtectedRoute><RoommateProfileView /></ProtectedRoute></LazyRoute>} />

            {/* RentMate Enhanced: Discover, Matches, Connections, Chat, Profiles */}
            <Route path="/rentmate/discover" element={<LazyRoute><ProtectedRoute><DiscoverPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/rentmate/matches" element={<LazyRoute><ProtectedRoute><MatchesPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/rentmate/requests" element={<LazyRoute><ProtectedRoute><ConnectionRequestsPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/rentmate/notifications" element={<Navigate to="/rentmate/requests" replace />} />
            <Route path="/rentmate/chat" element={<LazyRoute><ProtectedRoute><ChatPage /></ProtectedRoute></LazyRoute>} />
            <Route path="/rentmate/chat/:convId" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
            <Route path="/rentmate/profile/:id" element={<LazyRoute><ProtectedRoute><RoommateProfileView /></ProtectedRoute></LazyRoute>} />
            <Route path="/rentmate/my-profile" element={<LazyRoute><ProtectedRoute><RoommateProfileView /></ProtectedRoute></LazyRoute>} />
            <Route path="/rentmate/edit-profile" element={<LazyRoute><ProtectedRoute><EditRentMateProfile /></ProtectedRoute></LazyRoute>} />
            {/* /rentmate/onboarding alias — same component as /roommate/onboarding */}
            <Route path="/rentmate/onboarding" element={<LazyRoute><ProtectedRoute><RoommateOnboarding /></ProtectedRoute></LazyRoute>} />

            {/* Jobs and Internships */}
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/internships" element={<JobsPage />} />
            {/* Career Roadmap Hubs (slug-specific — must come BEFORE the /careers alias) */}
            <Route path="/careers/:slug" element={<CareerHubPage />} />
            <Route path="/careers" element={<Navigate to="/career-roadmaps" replace />} />
            
            {/* Coaching Institutes */}
            <Route path="/coaching" element={<CoachingPage />} />
            <Route path="/coaching-institutes" element={<CoachingPage />} />
            
            {/* Home Tutors */}
            <Route path="/home-tutors" element={<HomeTutorSearchPage />} />
            <Route path="/home-tutors/register" element={<ProtectedRoute><HomeTutorOnboarding /></ProtectedRoute>} />
            <Route path="/home-tutors/my-profile" element={<ProtectedRoute><HomeTutorProfilePage /></ProtectedRoute>} />
            <Route path="/home-tuition" element={<HomeTutorSearchPage />} />
            
            {/* College Finder Admin Management Tools (Phase 5) */}
            <Route path="/admin/college-finder/*" element={
              <ProtectedRoute allowedRoles={['super_admin', 'platform_admin', 'content_manager']}>
                <LazyRoute><CfAdminPage /></LazyRoute>
              </ProtectedRoute>
            } />
            <Route path="/admin/cf/*" element={
              <ProtectedRoute allowedRoles={['super_admin', 'platform_admin', 'content_manager']}>
                <LazyRoute><CfAdminPage /></LazyRoute>
              </ProtectedRoute>
            } />
            
            {/* Admin Routes - AdminLayout handles its own internal routing */}
            <Route path="/admin/*" element={
              <ProtectedRoute allowedRoles={['super_admin', 'platform_admin', 'developer', 'support', 'content_manager', 'moderator']}>
                <AdminLayout />
              </ProtectedRoute>
            } />
            
            {/* Teacher Portal Routes - TeacherLayout handles its own internal routing */}
            <Route path="/teacher/*" element={
              <ProtectedRoute allowedRoles={['teacher', 'teacher_pending', 'super_admin', 'platform_admin', 'developer']}>
                <TeacherLayout />
              </ProtectedRoute>
            } />
            
            {/* Counselor Portal Routes - CounselorLayout handles its own internal routing */}
            <Route path="/counselor/*" element={
              <ProtectedRoute allowedRoles={['counselor', 'super_admin', 'platform_admin', 'developer']}>
                <CounselorLayout />
              </ProtectedRoute>
            } />
            
            {/* PG Owner Portal Routes */}
            <Route path="/pg-owner/*" element={
              <ProtectedRoute allowedRoles={['pg_owner', 'super_admin', 'platform_admin', 'developer']}>
                <PGOwnerLayout />
              </ProtectedRoute>
            } />

            {/* In-App Catch-All 404 Route */}
            <Route path="*" element={<LazyRoute><NotFoundPage /></LazyRoute>} />
          </Routes>
          </AppLayout>
          </Router>
        </CompareProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
