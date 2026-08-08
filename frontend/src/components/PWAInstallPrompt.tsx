import React, { useEffect, useState, useCallback } from 'react';
import { X, Share, Download, Smartphone } from 'lucide-react';

const PWA_PROMPT_KEY = 'pwa_prompt_shown_at';
const PWA_DISMISSED_KEY = 'pwa_prompt_dismissed';
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

type Platform = 'android' | 'ios' | 'other';

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'other';
}

function isInStandaloneMode(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  );
}

function shouldShowPrompt(): boolean {
  // Never show if already installed as PWA
  if (isInStandaloneMode()) return false;

  // Never show on desktop
  const platform = detectPlatform();
  if (platform === 'other') return false;

  // Check if permanently dismissed
  if (localStorage.getItem(PWA_DISMISSED_KEY) === 'true') return false;

  // Throttle: once per week
  const lastShown = localStorage.getItem(PWA_PROMPT_KEY);
  if (lastShown) {
    const diff = Date.now() - parseInt(lastShown, 10);
    if (diff < ONE_WEEK_MS) return false;
  }

  return true;
}

const PWAInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [visible, setVisible] = useState(false);
  const [platform, setPlatform] = useState<Platform>('other');
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    const p = detectPlatform();
    setPlatform(p);

    if (!shouldShowPrompt()) return;

    if (p === 'android') {
      // Wait for beforeinstallprompt (Chrome on Android)
      const handler = (e: Event) => {
        e.preventDefault();
        setDeferredPrompt(e);
        // Small delay so user has time to interact with the page first
        setTimeout(() => setVisible(true), 3000);
        localStorage.setItem(PWA_PROMPT_KEY, Date.now().toString());
      };
      window.addEventListener('beforeinstallprompt', handler);
      return () => window.removeEventListener('beforeinstallprompt', handler);
    } else if (p === 'ios') {
      // iOS Safari doesn't have beforeinstallprompt — show a manual guide
      setTimeout(() => {
        setVisible(true);
        localStorage.setItem(PWA_PROMPT_KEY, Date.now().toString());
      }, 5000);
    }
  }, []);

  const handleInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    setInstalling(true);
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setInstalling(false);
    setVisible(false);
    if (outcome === 'dismissed') {
      localStorage.setItem(PWA_DISMISSED_KEY, 'true');
    }
  }, [deferredPrompt]);

  const handleDismiss = useCallback(() => {
    setVisible(false);
    // Don't permanently dismiss — just record time (throttled, not blocked)
  }, []);

  const handleNeverAsk = useCallback(() => {
    setVisible(false);
    localStorage.setItem(PWA_DISMISSED_KEY, 'true');
  }, []);

  if (!visible) return null;

  // ── iOS Safari — Share button guide ──────────────────────────────────────
  if (platform === 'ios') {
    return (
      <div
        className="fixed bottom-20 left-4 right-4 z-[60] md:hidden"
        role="dialog"
        aria-label="Install CareerPilot"
      >
        {/* Tooltip bubble */}
        <div className="relative bg-gray-900 dark:bg-gray-800 text-white rounded-2xl p-4 shadow-2xl">
          {/* Close */}
          <button
            onClick={handleDismiss}
            className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-white dark:bg-gray-800/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-3 pr-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg">
              <img
                src="/cp-brand.png"
                alt="CareerPilot"
                className="w-8 h-8 rounded-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
            <div>
              <p className="font-semibold text-sm text-white">Install CareerPilot</p>
              <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                Get instant career guidance — no browser needed.
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 bg-white dark:bg-gray-800/10 rounded-xl px-3 py-2.5">
            <Share className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <p className="text-xs text-gray-200 leading-snug">
              Tap <span className="font-semibold text-white">Share</span> below, then{' '}
              <span className="font-semibold text-white">"Add to Home Screen"</span>
            </p>
          </div>

          {/* Dismiss options */}
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleDismiss}
              className="flex-1 py-2 text-xs text-gray-400 hover:text-white transition-colors"
            >
              Maybe later
            </button>
            <button
              onClick={handleNeverAsk}
              className="flex-1 py-2 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-300 transition-colors"
            >
              Don't show again
            </button>
          </div>

          {/* Arrow pointing down to share button */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-gray-900 dark:bg-gray-800 rotate-45 rounded-sm" />
        </div>
      </div>
    );
  }

  // ── Android Chrome — Native install bottom sheet ──────────────────────────
  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-[60] md:hidden"
      role="dialog"
      aria-label="Install CareerPilot"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 -top-[100vh] bg-black/20"
        onClick={handleDismiss}
      />

      {/* Bottom sheet */}
      <div
        className="relative bg-white dark:bg-gray-900 rounded-t-3xl shadow-2xl pt-3"
        style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 1.5rem))' }}
      >
        {/* Handle bar */}
        <div className="w-10 h-1 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto mb-4" />

        <div className="px-5 pb-2">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <img
                  src="/cp-brand.png"
                  alt="CareerPilot"
                  className="w-10 h-10 rounded-xl"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white text-base">CareerPilot</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <Smartphone className="w-3 h-3" />
                  Add to Home Screen
                </p>
              </div>
            </div>
            <button
              onClick={handleDismiss}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-5 leading-relaxed">
            Get instant AI career guidance — works offline, loads instantly,
            and feels like a native app. No Play Store needed.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2 mb-5">
            {['⚡ Instant load', '📶 Works offline', '🔔 Notifications', '🚀 No Play Store'].map((f) => (
              <span
                key={f}
                className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-medium"
              >
                {f}
              </span>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleNeverAsk}
              className="flex-1 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-2xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 transition-colors"
            >
              Maybe later
            </button>
            <button
              onClick={handleInstall}
              disabled={installing}
              className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-500/30 disabled:opacity-70"
            >
              {installing ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t dark:border-gray-700-white rounded-full animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {installing ? 'Installing…' : 'Install App'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;
