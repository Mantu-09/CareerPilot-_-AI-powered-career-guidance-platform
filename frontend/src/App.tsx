import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import TeacherSearchPage from './pages/TeacherSearchPage';
import TeacherDetailPage from './pages/TeacherDetailPage';
import CounselorSearchPage from './pages/CounselorSearchPage';
import CollegesPage from './pages/CollegesPage';
import StudyPlannerPage from './pages/StudyPlannerPage';
import AssessmentPage from './pages/AssessmentPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AIChatPage from './pages/AIChatPage';
import ProfilePage from './pages/ProfilePage';
import ProfileCompletionPage from './pages/ProfileCompletionPage';
import SettingsPage from './pages/SettingsPage';
import PapersPage from './pages/PapersPage';

// Accommodation Module
import { AccommodationSearchPage, PropertyDetailPage } from './pages/accommodation';

// Roommate Matching (New Separate Feature)
import RoommateOnboarding from './pages/RoommateOnboarding';
import RoommateSearch from './pages/RoommateSearch';
import RoommateMatches from './pages/RoommateMatches';
import RoommateProfileView from './pages/RoommateProfileView';

// Jobs and Internships
import JobsPage from './pages/JobsPage';

// Coaching Institutes
import CoachingPage from './pages/CoachingPage';

// Home Tutors
import HomeTutorSearchPage from './pages/HomeTutorSearchPage';
import HomeTutorOnboarding from './pages/HomeTutorOnboarding';
import HomeTutorProfilePage from './pages/HomeTutorProfilePage';

// PG Owner Portal
import { PGOwnerLayout } from './pages/pg-owner';

// Admin Layout (includes its own internal routing)
import { AdminLayout } from './pages/admin';

// Teacher Portal Layout (includes its own internal routing)
import { TeacherLayout } from './pages/teacher';

// Counselor Portal Layout (includes its own internal routing)
import { CounselorLayout } from './pages/counselor';

// Route protection
import ProtectedRoute from './components/ProtectedRoute';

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
                        location.pathname.startsWith('/pg-owner');
  
  const shouldHideFooter = hideFooterRoutes.includes(location.pathname) || isPortalRoute;

  // For portal layouts (admin, teacher, etc.), render without navbar wrapper
  if (isPortalRoute) {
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
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      {!shouldHideFooter && <Footer />}
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/teachers" element={<TeacherSearchPage />} />
            <Route path="/teachers/:id" element={<TeacherDetailPage />} />
            <Route path="/counselors" element={<CounselorSearchPage />} />
            <Route path="/colleges" element={<CollegesPage />} />
            <Route path="/universities" element={<CollegesPage />} />
            <Route path="/study-planner" element={<ProtectedRoute><StudyPlannerPage /></ProtectedRoute>} />
            <Route path="/assessment" element={<ProtectedRoute><AssessmentPage /></ProtectedRoute>} />
            <Route path="/ai-chat" element={<ProtectedRoute><AIChatPage /></ProtectedRoute>} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/profile/complete" element={<ProtectedRoute><ProfileCompletionPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            
            {/* Previous Year Papers Routes */}
            <Route path="/papers" element={<PapersPage />} />
            <Route path="/papers/:slug" element={<PapersPage />} />
            
            {/* Accommodation/PG Finder Routes */}
            <Route path="/accommodation" element={<AccommodationSearchPage />} />
            <Route path="/accommodation/:id" element={<PropertyDetailPage />} />
            <Route path="/pg" element={<AccommodationSearchPage />} />
            <Route path="/pg/:id" element={<PropertyDetailPage />} />
            <Route path="/hostels" element={<AccommodationSearchPage />} />
            
            {/* Find Roommate - Secure Matching System */}
            <Route path="/roommate/onboarding" element={<ProtectedRoute><RoommateOnboarding /></ProtectedRoute>} />
            <Route path="/roommate/search" element={<ProtectedRoute><RoommateSearch /></ProtectedRoute>} />
            <Route path="/roommate/matches" element={<ProtectedRoute><RoommateMatches /></ProtectedRoute>} />
            <Route path="/roommate/my-profile" element={<ProtectedRoute><RoommateProfileView /></ProtectedRoute>} />
            <Route path="/roommate/profile/:id" element={<ProtectedRoute><RoommateProfileView /></ProtectedRoute>} />
            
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
          </Layout>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
