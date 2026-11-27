import { Toaster } from 'react-hot-toast';
import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileBottomNav from './MobileBottomNav';
import InternalLinksSection from '../seo/InternalLinksSection';
import CookieConsentBanner from '../CookieConsentBanner';

const PWAInstallPrompt = lazy(() => import('../PWAInstallPrompt'));

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const hideFooterRoutes = [
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
  ];

  // Portal routes have their own full-page sidebars/layouts (match exact path or sub-slash so public /teachers & /counselors keep main chrome)
  const isPortalRoute = location.pathname === '/admin' || location.pathname.startsWith('/admin/') ||
                        location.pathname === '/teacher' || location.pathname.startsWith('/teacher/') ||
                        location.pathname === '/counselor' || location.pathname.startsWith('/counselor/') ||
                        location.pathname === '/pg-owner' || location.pathname.startsWith('/pg-owner/') ||
                        location.pathname.startsWith('/plan/'); // shared roadmap — own header

  // Chat pages get full-screen treatment — no footer
  const isChatRoute = location.pathname.startsWith('/rentmate/chat');
  
  const isExamRoute = location.pathname.startsWith('/papers/exam');
  const shouldHideFooter = hideFooterRoutes.includes(location.pathname) || isPortalRoute || isChatRoute;

  // Preload likely next pages after 5 seconds of idle on homepage
  useEffect(() => {
    if (location.pathname === '/') {
      const timer = setTimeout(() => {
        if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
          (window as any).requestIdleCallback(() => {
            import('../../pages/CollegesPage');
            import('../../pages/AIChatPage');
          });
        } else if (typeof window !== 'undefined') {
          import('../../pages/CollegesPage');
          import('../../pages/AIChatPage');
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

  // For main app, use the horizontal navbar layout with zero-CLS static mounts
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: { maxWidth: '380px', fontSize: '14px' },
        }}
      />
      <Navbar />
      <main className="flex-1 pb-20 md:pb-0 pt-[76px] lg:pt-[112px]">
        {children}
      </main>
      <InternalLinksSection />
      {!shouldHideFooter && <Footer />}
      <MobileBottomNav />
      {mounted && <Suspense fallback={null}><PWAInstallPrompt /></Suspense>}
      <CookieConsentBanner />
    </div>
  );
};

export default AppLayout;
