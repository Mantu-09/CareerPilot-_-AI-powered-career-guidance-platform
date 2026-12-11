import React, { useEffect, useRef } from 'react';
import { NavigationType, useLocation, useNavigationType } from 'react-router-dom';
import SEOHead from './SEOHead';
import { SEO_CONFIG, getSEOMetadata } from '../metadata/seoConfig';
import { ADS_ENABLED, ADSENSE_CLIENT, isAdAllowedPath } from '../adAllowList';
import { hasAcceptedCookieConsent } from '../../utils/analytics';

const HASH_SCROLL_RETRY_TIMEOUT_MS = 2000;
const HASH_SCROLL_POLL_INTERVAL_MS = 50;

const STATIC_DUPLICATE_HEAD_SELECTORS = [
  'head link[rel="canonical"]:not([data-rh])',
  'head meta[name="robots"]:not([data-rh])',
  'head meta[name="googlebot"]:not([data-rh])',
  'head meta[name="description"]:not([data-rh])',
  'head meta[name="keywords"]:not([data-rh])',
  'head meta[property^="og:"]:not([data-rh])',
  'head meta[name^="twitter:"]:not([data-rh])',
  'head script[type="application/ld+json"]:not([data-rh])',
];

function isPageManagedRoute(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/colleges' || clean === '/universities') return true;
  if (clean.startsWith('/colleges/state/')) return true;
  if (/^\/colleges\/[^/]+$/.test(clean) && !(clean in SEO_CONFIG)) return true;
  if (clean.startsWith('/notes/') && clean !== '/notes/upload') return true;
  if (
    clean.startsWith('/papers/') &&
    !clean.includes('/exam/') &&
    !clean.includes('/group/') &&
    !(clean in SEO_CONFIG)
  ) {
    return true;
  }
  return false;
}

/** Known application route patterns — unknown paths receive noindex,nofollow instead of default indexable meta */
const KNOWN_PUBLIC_OR_APP_PATH_PREFIXES = [
  '/', '/teachers', '/counselors', '/colleges', '/universities', '/study-planner',
  '/assessment', '/ai-chat', '/plan/', '/guides', '/about', '/contact', '/privacy',
  '/privacy-policy', '/terms', '/terms-of-service', '/disclaimer', '/cookie-policy',
  '/copyright', '/dmca', '/feedback', '/reviews', '/changelog', '/roadmap', '/press',
  '/methodology', '/editorial-policy', '/corrections', '/login', '/signin', '/register',
  '/forgot-password', '/reset-password', '/profile', '/settings', '/papers', '/tools/',
  '/career-roadmaps', '/dashboard', '/exam-calendar', '/exams', '/paper-requests',
  '/notes', '/join/', '/accommodation', '/pg', '/hostels', '/roommates', '/roommate/',
  '/rentmate/', '/jobs', '/internships', '/careers', '/coaching', '/home-tutors',
  '/home-tuition', '/verify', '/admin', '/teacher', '/counselor', '/pg-owner',
];

function isKnownRoutePath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return true;
  return KNOWN_PUBLIC_OR_APP_PATH_PREFIXES.some(
    (p) => p !== '/' && (clean === p.replace(/\/$/, '') || clean.startsWith(p.endsWith('/') ? p : `${p}/`))
  );
}

const SEORouter: React.FC = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const hasMountedRef = useRef(false);
  const prevPathnameRef = useRef(location.pathname);

  const metadata = getSEOMetadata(location.pathname);
  const isUnknown404 = !isKnownRoutePath(location.pathname);
  const pageManaged = !isUnknown404 && isPageManagedRoute(location.pathname);
  const effectiveRobots =
    isUnknown404
      ? 'noindex, nofollow'
      : location.pathname.replace(/\/+$/, '') === '/colleges' && Boolean(location.search)
        ? 'noindex, follow'
        : metadata.robots;

  // F-01 & F-12: Remove static non-Helmet SEO tags once React Helmet owns <head> so
  // canonical/robots/description/JSON-LD never duplicate, and isolate AdSense Auto Ads
  // away from disallowed SPA transitions. Never touch verification or AdSense meta tags.
  useEffect(() => {
    let cancelled = false;
    let rafId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const cleanupStaticDuplicates = () => {
      if (cancelled || typeof document === 'undefined') return;
      if (isUnknown404) {
        document.querySelectorAll('head link[rel="canonical"]').forEach((el) => el.remove());
      }
      if (document.head?.querySelector('[data-rh]')) {
        STATIC_DUPLICATE_HEAD_SELECTORS.forEach((selector) => {
          document.querySelectorAll(selector).forEach((el) => el.remove());
        });
      }
    };

    cleanupStaticDuplicates();
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(() => {
        cleanupStaticDuplicates();
      });
    }
    timerId = setTimeout(cleanupStaticDuplicates, 0);

    const fullPath = `${location.pathname}${location.search}`;
    const adAllowed = isAdAllowedPath(fullPath, {
      noindex: Boolean(effectiveRobots && effectiveRobots.includes('noindex')),
      isErrorPage: isUnknown404,
    });

    if (!adAllowed && typeof window !== 'undefined' && typeof document !== 'undefined') {
      const existingAdsScripts = document.querySelectorAll('script[src*="adsbygoogle.js"]');
      const hasLoadedAdsRuntime =
        existingAdsScripts.length > 0 || Boolean((window as any).__careerpilotAdsLoaded);

      // Tear down any ad slots/Auto Ads containers immediately
      if (typeof (window as any).__careerpilotTeardownAdSense === 'function') {
        (window as any).__careerpilotTeardownAdSense();
      } else {
        (window as any).__careerpilotAdsLoaded = false;
        document.querySelectorAll('ins.adsbygoogle, .adsbygoogle-noablate').forEach((node) => node.remove());
        existingAdsScripts.forEach((node) => node.remove());
        if (Array.isArray((window as any).adsbygoogle) || (window as any).adsbygoogle) {
          try {
            (window as any).adsbygoogle.pauseAdRequests = 1;
          } catch {}
        }
      }

      // If adsbygoogle.js already initialized Auto Ads in this JS heap, force a clean
      // full-document transition onto the non-ad route so zero Auto Ads overlays survive.
      if (hasLoadedAdsRuntime && hasMountedRef.current && prevPathnameRef.current !== location.pathname) {
        window.location.replace(`${location.pathname}${location.search}${location.hash}`);
        return;
      }
    } else if (ADS_ENABLED && typeof window !== 'undefined') {
      const tryLoadAutoAds = () => {
        if (hasAcceptedCookieConsent() && typeof (window as any).__careerpilotLoadAdSense === 'function') {
          (window as any).__careerpilotLoadAdSense(ADSENSE_CLIENT);
        }
      };
      tryLoadAutoAds();
      window.addEventListener('careerpilot:consent-accepted', tryLoadAutoAds);
      return () => {
        cancelled = true;
        if (rafId !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
          window.cancelAnimationFrame(rafId);
        }
        if (timerId !== null) {
          clearTimeout(timerId);
        }
        window.removeEventListener('careerpilot:consent-accepted', tryLoadAutoAds);
      };
    }

    return () => {
      cancelled = true;
      if (rafId !== null && typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      if (timerId !== null) {
        clearTimeout(timerId);
      }
    };
  }, [location.pathname, location.search, location.hash, metadata.canonicalUrl, effectiveRobots, isUnknown404, pageManaged]);

  useEffect(() => {
    const isFirstMount = !hasMountedRef.current;
    const pathnameChanged = prevPathnameRef.current !== location.pathname;
    hasMountedRef.current = true;
    prevPathnameRef.current = location.pathname;

    if (location.hash && location.hash.length > 1) {
      const rawId = location.hash.slice(1);
      let targetId = rawId;
      try {
        targetId = decodeURIComponent(rawId);
      } catch {
        targetId = rawId;
      }

      if (targetId) {
        let disposed = false;
        let resolved = false;
        let rafId: number | null = null;
        let intervalId: ReturnType<typeof setInterval> | null = null;
        let timeoutId: ReturnType<typeof setTimeout> | null = null;
        let observer: MutationObserver | null = null;

        const stopWatching = () => {
          if (intervalId !== null) {
            clearInterval(intervalId);
            intervalId = null;
          }
          if (timeoutId !== null) {
            clearTimeout(timeoutId);
            timeoutId = null;
          }
          if (observer) {
            observer.disconnect();
            observer = null;
          }
        };

        const cleanup = () => {
          disposed = true;
          stopWatching();
          if (rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        };

        const scrollTargetIntoView = (target: HTMLElement) => {
          if (typeof target.scrollIntoView === 'function') {
            target.scrollIntoView({ block: 'start' });
          }
        };

        const tryScrollToTarget = (): boolean => {
          if (disposed || resolved) return true;
          const target = document.getElementById(targetId);
          if (!target) return false;
          resolved = true;
          stopWatching();
          if (typeof requestAnimationFrame !== 'undefined') {
            rafId = requestAnimationFrame(() => {
              rafId = null;
              if (!disposed) {
                scrollTargetIntoView(target);
              }
            });
          } else {
            scrollTargetIntoView(target);
          }
          return true;
        };

        if (tryScrollToTarget()) {
          return cleanup;
        }

        if (typeof MutationObserver !== 'undefined' && document.body) {
          observer = new MutationObserver(() => {
            tryScrollToTarget();
          });
          observer.observe(document.body, { childList: true, subtree: true });
        }

        intervalId = setInterval(() => {
          tryScrollToTarget();
        }, HASH_SCROLL_POLL_INTERVAL_MS);

        timeoutId = setTimeout(() => {
          if (disposed || resolved) return;
          if (!tryScrollToTarget()) {
            cleanup();
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
          }
        }, HASH_SCROLL_RETRY_TIMEOUT_MS);

        return cleanup;
      }
    }

    // Without a hash, preserve instant scroll-to-top on initial mount / non-POP pathname changes,
    // overriding global CSS `scroll-behavior: smooth` without breaking POP Back/Forward restoration.
    if (isFirstMount || (pathnameChanged && navigationType !== NavigationType.Pop)) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [location.pathname, location.hash, location.key, navigationType]);

  if (pageManaged) {
    return null;
  }

  if (isUnknown404) {
    return (
      <SEOHead
        title="Page Not Found (404) | CareerPilot"
        description="The requested page could not be found on CareerPilot."
        canonicalUrl=""
        robots="noindex, nofollow"
      />
    );
  }

  return (
    <SEOHead
      title={metadata.title}
      description={metadata.description}
      keywords={metadata.keywords}
      ogImage={metadata.ogImage}
      ogType={metadata.ogType}
      canonicalUrl={metadata.canonicalUrl}
      robots={effectiveRobots}
      jsonLd={metadata.schema}
    />
  );
};

export default SEORouter;
