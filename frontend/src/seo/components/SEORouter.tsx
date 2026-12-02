import React, { useEffect, useRef } from 'react';
import { NavigationType, useLocation, useNavigationType } from 'react-router-dom';
import SEOHead from './SEOHead';
import { getSEOMetadata } from '../metadata/seoConfig';

const HASH_SCROLL_RETRY_TIMEOUT_MS = 2000;
const HASH_SCROLL_POLL_INTERVAL_MS = 50;

const SEORouter: React.FC = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const hasMountedRef = useRef(false);
  const prevPathnameRef = useRef(location.pathname);

  const metadata = getSEOMetadata(location.pathname);
  const effectiveRobots =
    location.pathname.replace(/\/+$/, '') === '/colleges' && Boolean(location.search)
      ? 'noindex, follow'
      : metadata.robots;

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
