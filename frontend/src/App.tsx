import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import PageLoader from './components/PageLoader';
import OfflineIndicator from './components/OfflineIndicator';
import { Toaster } from 'react-hot-toast';
// SEORouter is intentionally NOT lazy — it controls <title> and <meta> for every route.
// Lazy-loading it would mean Googlebot sees the shell title for all pages.
import SEORouter from './seo/components/SEORouter';

// Navbar is 44KB — lazy load it since app shell nav covers the initial view
const Navbar = lazy(() => import('./components/layout/Navbar'));
const ProtectedRoute = lazy(() => import('./components/ProtectedRoute'));
const MobileBottomNav = lazy(() => import('./components/layout/MobileBottomNav'));
const PWAInstallPrompt = lazy(() => import('./components/PWAInstallPrompt'));
const Footer = lazy(() => import('./components/layout/Footer'));
const InternalLinksSection = lazy(() => import('./components/seo/InternalLinksSection'));
const OnPageSEOBlock = lazy(() => import('./components/seo/OnPageSEOBlock'));
const CookieConsentBanner = lazy(() => import('./components/CookieConsentBanner'));

const HomePage = lazy(() => import('./pages/HomePage'));
const TeacherSearchPage = lazy(() => import('./pages/TeacherSearchPage'));
const TeacherDetailPage = lazy(() => import('./pages/TeacherDetailPage'));
const CounselorSearchPage = lazy(() => import('./pages/CounselorSearchPage'));
const CollegesPage = lazy(() => import('./pages/CollegesPage'));
const StudyPlannerPage = lazy(() => import('./pages/StudyPlannerPage'));
const AssessmentPage = lazy(() => import('./pages/AssessmentPage'));
const TakeAssessmentPage = lazy(() => import('./pages/TakeAssessmentPage'));
const AssessmentResultPage = lazy(() => import('./pages/AssessmentResultPage'));
const GuidesIndexPage = lazy(() => import('./pages/guides/GuidesIndexPage'));
const GuideCategoryPage = lazy(() => import('./pages/guides/GuideCategoryPage'));
const GuideArticlePage = lazy(() => import('./pages/guides/GuideArticlePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsOfServicePage = lazy(() => import('./pages/TermsOfServicePage'));
const DisclaimerPage = lazy(() => import('./pages/DisclaimerPage'));
const CookiePolicyPage = lazy(() => import('./pages/CookiePolicyPage'));
const DMCAPage = lazy(() => import('./pages/DMCAPage'));
const FeedbackPage = lazy(() => import('./pages/FeedbackPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const AIChatPage = lazy(() => import('./pages/AIChatPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ProfileCompletionPage = lazy(() => import('./pages/ProfileCompletionPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const PapersPage = lazy(() => import('./pages/PapersPage'));
const PapersCategoryPage = lazy(() => import('./pages/PapersCategoryPage'));
const ExamPage = lazy(() => import('./pages/ExamPage'));
const ExamResultPage = lazy(() => import('./pages/ExamResultPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const SharedRoadmapPage = lazy(() => import('./pages/SharedRoadmapPage'));
const StudyGroupCreatePage = lazy(() => import('./pages/StudyGroupCreatePage'));
const StudyGroupJoinPage = lazy(() => import('./pages/StudyGroupJoinPage'));
const StudyGroupLobbyPage = lazy(() => import('./pages/StudyGroupLobbyPage'));
const ExamCalendarPage = lazy(() => import('./pages/ExamCalendarPage'));
const PaperRequestBoardPage = lazy(() => import('./pages/PaperRequestBoardPage'));

// Handwritten Notes
const NotesPage = lazy(() => import('./pages/NotesPage'));
const NotesStreamPage = lazy(() => import('./pages/NotesStreamPage'));
const NoteViewerPage = lazy(() => import('./pages/NoteViewerPage'));

const AccommodationSearchPage = lazy(() =>
  import('./pages/accommodation').then((module) => ({ default: module.AccommodationSearchPage }))
);
const PropertyDetailPage = lazy(() =>
  import('./pages/accommodation').then((module) => ({ default: module.PropertyDetailPage }))
);
const MyInquiriesPage = lazy(() => import('./pages/accommodation/MyInquiriesPage'));

const RoommateOnboarding = lazy(() => import('./pages/RoommateOnboarding'));
const RoommateProfileView = lazy(() => import('./pages/RoommateProfileView'));

// RentMate Enhanced Features
const DiscoverPage = lazy(() => import('./pages/accommodation/DiscoverPage'));
const MatchesPage = lazy(() => import('./pages/accommodation/MatchesPage'));
const ConnectionRequestsPage = lazy(() => import('./pages/accommodation/ConnectionRequestsPage'));
const ChatPage = lazy(() => import('./pages/accommodation/ChatPage'));
const EditRentMateProfile = lazy(() => import('./pages/accommodation/EditRentMateProfile'));

const JobsPage = lazy(() => import('./pages/JobsPage'));
const CoachingPage = lazy(() => import('./pages/CoachingPage'));

const HomeTutorSearchPage = lazy(() => import('./pages/HomeTutorSearchPage'));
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
  '/':              () => import('./pages/HomePage'),
  '/ai-chat':       () => import('./pages/AIChatPage'),
  '/exam-calendar': () => import('./pages/ExamCalendarPage'),
  '/dashboard':     () => import('./pages/DashboardPage'),
  '/profile':       () => import('./pages/ProfilePage'),
  '/colleges':      () => import('./pages/CollegesPage'),
  '/papers':        () => import('./pages/PapersPage'),
  '/teachers':      () => import('./pages/TeacherSearchPage'),
  '/counselors':    () => import('./pages/CounselorSearchPage'),
  '/study-planner': () => import('./pages/StudyPlannerPage'),
  '/assessment':    () => import('./pages/AssessmentPage'),
  '/accommodation': () => import('./pages/accommodation/AccommodationSearchPage' as any),
  '/jobs':          () => import('./pages/JobsPage'),
};

/**
 * Prefetch a page chunk by route path. Call on hover or touchstart.
 * Safe to call multiple times — dynamic import() caches after first load.
 */
export function prefetchRoute(path: string): void {
  const fn = PREFETCH_MAP[path];
  if (fn) fn().catch(() => { /* non-fatal — silently ignore network errors */ });
}

// Layout component that conditionally shows sidebar and footer
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const hideFooterRoutes = ['/ai-chat'];

  // Check for portal routes (need exact patterns to avoid matching /teachers, /counselors)
  const isPortalRoute = location.pathname.startsWith('/admin') ||
                        location.pathname === '/teacher' ||
                        location.pathname.startsWith('/teacher/') ||
                        location.pathname === '/counselor' ||
                        location.pathname.startsWith('/counselor/') ||
                        location.pathname.startsWith('/pg-owner') ||
                        location.pathname.startsWith('/plan/'); // shared roadmap — own header

  // Chat pages get full-screen treatment — no footer (like WhatsApp / LinkedIn)
  const isChatRoute = location.pathname.startsWith('/rentmate/chat');
  
  const isExamRoute = location.pathname.startsWith('/papers/exam');
  const shouldHideFooter = hideFooterRoutes.includes(location.pathname) || isPortalRoute || isChatRoute;

  // Preload likely next pages after 5 seconds of idle on homepage
  useEffect(() => {
    if (location.pathname === '/') {
      const timer = setTimeout(() => {
        if ('requestIdleCallback' in window) {
          (window as any).requestIdleCallback(() => {
            import('./pages/CollegesPage');
            import('./pages/AIChatPage');
          });
        } else {
          import('./pages/CollegesPage');
          import('./pages/AIChatPage');
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  // For portal layouts (admin, teacher, etc.), render without navbar wrapper
  if (isPortalRoute || isExamRoute) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <main className="flex-1">
          {children}
        </main>
      </div>
    );
  }

  // For main app, use the horizontal navbar layout
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Suspense fallback={null}><Navbar /></Suspense>
      <main className="flex-1 pb-20 md:pb-0 pt-[76px] lg:pt-[112px]">
        <Suspense fallback={null}><OnPageSEOBlock /></Suspense>
        {children}
      </main>
      <Suspense fallback={null}><InternalLinksSection /></Suspense>
      {!shouldHideFooter && <Suspense fallback={null}><Footer /></Suspense>}
      <Suspense fallback={null}><MobileBottomNav /></Suspense>
      <Suspense fallback={null}><PWAInstallPrompt /></Suspense>
      <Suspense fallback={null}><CookieConsentBanner /></Suspense>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <SEORouter />
          <Layout>
          {/* 8A — Global offline banner */}
          <OfflineIndicator />
          {/* 8B — Toast notifications (react-hot-toast) */}
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 4000,
              style: { maxWidth: '380px', fontSize: '14px' },
            }}
          />
          <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/teachers" element={<TeacherSearchPage />} />
            <Route path="/teachers/:id" element={<TeacherDetailPage />} />
            <Route path="/counselors" element={<CounselorSearchPage />} />
            <Route path="/colleges" element={<CollegesPage />} />
            <Route path="/universities" element={<CollegesPage />} />
            <Route path="/study-planner" element={<ProtectedRoute><StudyPlannerPage /></ProtectedRoute>} />
            <Route path="/assessment" element={<ProtectedRoute><AssessmentPage /></ProtectedRoute>} />
            <Route path="/assessment/take" element={<ProtectedRoute><TakeAssessmentPage /></ProtectedRoute>} />
            <Route path="/assessment/results" element={<ProtectedRoute><AssessmentResultPage /></ProtectedRoute>} />
            <Route path="/ai-chat" element={<ProtectedRoute><AIChatPage /></ProtectedRoute>} />

            {/* Public shared roadmap — no auth required */}
            <Route path="/plan/:shareId" element={<SharedRoadmapPage />} />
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
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/profile/complete" element={<ProtectedRoute><ProfileCompletionPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            
            {/* Previous Year Papers Routes */}
            <Route path="/papers" element={<PapersPage />} />
            <Route path="/papers/group/create" element={<ProtectedRoute><StudyGroupCreatePage /></ProtectedRoute>} />
            <Route path="/papers/group/:id" element={<ProtectedRoute><StudyGroupLobbyPage /></ProtectedRoute>} />
            <Route path="/papers/exam/:attemptId" element={<ProtectedRoute><ExamPage /></ProtectedRoute>} />
            <Route path="/papers/exam/:attemptId/result" element={<ProtectedRoute><ExamResultPage /></ProtectedRoute>} />
            <Route path="/papers/:category" element={<PapersCategoryPage />} />

            {/* Student Progress Dashboard */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

            {/* Exam Calendar — upcoming real exam dates */}
            <Route path="/exam-calendar" element={<ExamCalendarPage />} />

            {/* Paper Request Board — students upvote papers */}
            <Route path="/paper-requests" element={<PaperRequestBoardPage />} />

            {/* Handwritten Notes Routes */}
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/notes/:slug" element={<NotesStreamPage />} />
            {/* Viewer requires auth — 401 from the API redirects to /login */}
            <Route path="/notes/:slug/:id" element={<ProtectedRoute><NoteViewerPage /></ProtectedRoute>} />

            {/* Study Groups — Join via invite code (public) */}
            <Route path="/join/:inviteCode" element={<StudyGroupJoinPage />} />
            
            {/* Accommodation/PG Finder Routes */}
            <Route path="/accommodation" element={<AccommodationSearchPage />} />
            <Route path="/accommodation/my-inquiries" element={<ProtectedRoute><MyInquiriesPage /></ProtectedRoute>} />
            <Route path="/accommodation/:id" element={<PropertyDetailPage />} />
            <Route path="/pg" element={<AccommodationSearchPage />} />
            <Route path="/pg/:id" element={<PropertyDetailPage />} />
            <Route path="/hostels" element={<AccommodationSearchPage />} />
            
            {/* Find Roommate - legacy routes redirect to new RentMate Enhanced pages */}
            <Route path="/roommates" element={<Navigate to="/rentmate/discover" replace />} />
            <Route path="/roommate/search" element={<Navigate to="/rentmate/discover" replace />} />
            <Route path="/roommate/matches" element={<Navigate to="/rentmate/matches" replace />} />
            <Route path="/roommate/onboarding" element={<ProtectedRoute><RoommateOnboarding /></ProtectedRoute>} />
            <Route path="/roommate/my-profile" element={<ProtectedRoute><RoommateProfileView /></ProtectedRoute>} />
            <Route path="/roommate/profile/:id" element={<ProtectedRoute><RoommateProfileView /></ProtectedRoute>} />

            {/* RentMate Enhanced: Discover, Matches, Connections, Chat, Profiles */}
            <Route path="/rentmate/discover" element={<ProtectedRoute><DiscoverPage /></ProtectedRoute>} />
            <Route path="/rentmate/matches" element={<ProtectedRoute><MatchesPage /></ProtectedRoute>} />
            <Route path="/rentmate/requests" element={<ProtectedRoute><ConnectionRequestsPage /></ProtectedRoute>} />
            <Route path="/rentmate/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
            <Route path="/rentmate/chat/:convId" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
            <Route path="/rentmate/profile/:id" element={<ProtectedRoute><RoommateProfileView /></ProtectedRoute>} />
            <Route path="/rentmate/my-profile" element={<ProtectedRoute><RoommateProfileView /></ProtectedRoute>} />
            <Route path="/rentmate/edit-profile" element={<ProtectedRoute><EditRentMateProfile /></ProtectedRoute>} />
            {/* /rentmate/onboarding alias — same component as /roommate/onboarding */}
            <Route path="/rentmate/onboarding" element={<ProtectedRoute><RoommateOnboarding /></ProtectedRoute>} />

            {/* Jobs and Internships */}
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/internships" element={<JobsPage />} />
            <Route path="/careers" element={<JobsPage />} />
            
            {/* Coaching Institutes */}
            <Route path="/coaching" element={<CoachingPage />} />
            <Route path="/coaching-institutes" element={<CoachingPage />} />
            
            {/* Home Tutors */}
            <Route path="/home-tutors" element={<HomeTutorSearchPage />} />
            <Route path="/home-tutors/register" element={<ProtectedRoute><HomeTutorOnboarding /></ProtectedRoute>} />
            <Route path="/home-tutors/my-profile" element={<ProtectedRoute><HomeTutorProfilePage /></ProtectedRoute>} />
            <Route path="/home-tuition" element={<HomeTutorSearchPage />} />
            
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
          </Routes>
          </Suspense>
          </Layout>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
