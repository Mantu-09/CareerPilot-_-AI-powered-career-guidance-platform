import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import TeacherSearchPage from './pages/TeacherSearchPage';
import CounselorSearchPage from './pages/CounselorSearchPage';
import CollegeSearchPage from './pages/CollegeSearchPage';
import StudyPlannerPage from './pages/StudyPlannerPage';
import AssessmentPage from './pages/AssessmentPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AIChatPage from './pages/AIChatPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

// Accommodation Module
import { AccommodationSearchPage, PropertyDetailPage, RentMatePage, RentMateProfilePage, RentMateSettingsPage } from './pages/accommodation';

// PG Owner Portal
import { PGOwnerLayout } from './pages/pg-owner';

// Admin Layout (includes its own internal routing)
import { AdminLayout } from './pages/admin';

// Teacher Portal Layout (includes its own internal routing)
import { TeacherLayout } from './pages/teacher';

// Counselor Portal Layout (includes its own internal routing)
import { CounselorLayout } from './pages/counselor';

// Layout component that conditionally shows footer
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const hideFooterRoutes = ['/ai-chat'];
  const shouldHideFooter = hideFooterRoutes.includes(location.pathname) || 
                           location.pathname.startsWith('/admin') ||
                           location.pathname.startsWith('/teacher') ||
                           location.pathname.startsWith('/counselor') ||
                           location.pathname.startsWith('/pg-owner');
  const shouldHideNavbar = location.pathname.startsWith('/admin') ||
                           location.pathname.startsWith('/teacher') ||
                           location.pathname.startsWith('/counselor') ||
                           location.pathname.startsWith('/pg-owner');

  return (
    <div className="min-h-screen flex flex-col">
      {!shouldHideNavbar && <Navbar />}
      <main className="flex-1">
        {children}
      </main>
      {!shouldHideFooter && <Footer />}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/teachers" element={<TeacherSearchPage />} />
            <Route path="/counselors" element={<CounselorSearchPage />} />
            <Route path="/colleges" element={<CollegeSearchPage />} />
            <Route path="/study-planner" element={<StudyPlannerPage />} />
            <Route path="/assessment" element={<AssessmentPage />} />
            <Route path="/ai-chat" element={<AIChatPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            
            {/* Accommodation/PG Finder Routes */}
            <Route path="/accommodation" element={<AccommodationSearchPage />} />
            <Route path="/accommodation/:id" element={<PropertyDetailPage />} />
            <Route path="/pg" element={<AccommodationSearchPage />} />
            <Route path="/pg/:id" element={<PropertyDetailPage />} />
            <Route path="/hostels" element={<AccommodationSearchPage />} />
            
            {/* RentMate - Roommate Matching Routes */}
            <Route path="/accommodation/rentmate" element={<RentMatePage />} />
            <Route path="/accommodation/rentmate/profile" element={<RentMateProfilePage />} />
            <Route path="/accommodation/rentmate/profile/create" element={<RentMateProfilePage />} />
            <Route path="/accommodation/rentmate/profile/edit" element={<RentMateProfilePage />} />
            <Route path="/accommodation/rentmate/settings" element={<RentMateSettingsPage />} />
            
            {/* Admin Routes - AdminLayout handles its own internal routing */}
            <Route path="/admin/*" element={<AdminLayout />} />
            
            {/* Teacher Portal Routes - TeacherLayout handles its own internal routing */}
            <Route path="/teacher/*" element={<TeacherLayout />} />
            
            {/* Counselor Portal Routes - CounselorLayout handles its own internal routing */}
            <Route path="/counselor/*" element={<CounselorLayout />} />
            
            {/* PG Owner Portal Routes */}
            <Route path="/pg-owner/*" element={<PGOwnerLayout />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;
