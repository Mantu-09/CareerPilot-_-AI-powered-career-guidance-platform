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

  // ── iOS Safari — Share button guide ──────────────────────────────────────────────
  if (platform === 'ios') {
    return (
      <div
        className="fixed bottom-[76px] left-3 right-3 z-[9998] md:hidden"
        role="dialog"
        aria-label="Install CareerPilot"
      >
        <div className="relative bg-gray-900 dark:bg-gray-800 text-white rounded-2xl p-4 shadow-2xl border border-white/10">
          {/* Close */}
          <button
            onClick={handleDismiss}
            className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-white/10 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 pr-6">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg">
              <img
                src="/cp-brand.png"
                alt="CareerPilot"
                className="w-8 h-8 rounded-lg"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm text-white">Install CareerPilot App</p>
              <div className="mt-1.5 flex items-center gap-2 bg-white/10 rounded-lg px-2.5 py-1.5">
                <Share className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                <p className="text-xs text-gray-200 leading-snug">
                  Tap <span className="font-semibold text-white">Share</span> → <span className="font-semibold text-white">"Add to Home Screen"</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-2 mt-3">
            <button onClick={handleDismiss} className="flex-1 py-1.5 text-xs text-gray-400 hover:text-white transition-colors">
              Later
            </button>
            <button onClick={handleNeverAsk} className="flex-1 py-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors">
              Don't show again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Android Chrome — Compact sticky banner above bottom nav ──────────────
  return (
    <div
      className="fixed bottom-[76px] left-3 right-3 z-[9998] md:hidden"
      role="dialog"
      aria-label="Install CareerPilot"
    >
      <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 rounded-2xl p-4 shadow-2xl shadow-purple-900/40 border border-white/10">
        <div className="flex items-center gap-3">
          {/* Icon */}
          <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <img
              src="/cp-brand.png"
              alt="CareerPilot"
              className="w-8 h-8 rounded-lg"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          </div>

          {/* Text */}
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold text-sm leading-tight">Install CareerPilot</p>
            <p className="text-white/75 text-xs mt-0.5">Fast • Works offline • No Play Store</p>
          </div>

          {/* Install Button */}
          <button
            onClick={handleInstall}
            disabled={installing}
            className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 bg-white text-violet-700 rounded-xl font-bold text-sm shadow-lg hover:bg-violet-50 active:scale-95 transition-all disabled:opacity-70"
          >
            <Download className="w-4 h-4" />
            {installing ? 'Installing…' : 'Install'}
          </button>

          {/* Dismiss */}
          <button
            onClick={handleNeverAsk}
            className="flex-shrink-0 p-1.5 text-white/60 hover:text-white transition-colors"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;
