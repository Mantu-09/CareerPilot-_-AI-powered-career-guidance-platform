import { useState, useEffect } from 'react';

// ──────────────────────────────────────────────────────────────────────────────
// usePWAInstall
// Captures the browser's `beforeinstallprompt` event and exposes a one-click
// install trigger. Also detects whether the app is already installed (running
// in standalone mode) so we can hide the install button post-install.
// ──────────────────────────────────────────────────────────────────────────────

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface UsePWAInstallResult {
  canInstall: boolean;       // true = browser supports install + not yet installed
  isInstalled: boolean;      // true = already running as installed PWA
  isIOS: boolean;            // iOS needs manual "Add to Home Screen" instructions
  install: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  dismiss: () => void;       // user closed the prompt without installing
}

const DISMISSED_KEY = 'pwa_install_dismissed_at';
const DISMISS_COOLDOWN_DAYS = 3; // re-show banner after 3 days

const isRunningAsStandalone = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  );
};

const isIOSDevice = (): boolean => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window as any).MSStream;
};

const isDismissedRecently = (): boolean => {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false;
  const ts = localStorage.getItem(DISMISSED_KEY);
  if (!ts) return false;
  const days = (Date.now() - Number(ts)) / (1000 * 60 * 60 * 24);
  return days < DISMISS_COOLDOWN_DAYS;
};

export const usePWAInstall = (): UsePWAInstallResult => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [canInstall, setCanInstall] = useState(false);
  const [dismissed, setDismissed] = useState(isDismissedRecently);
  const installed = isRunningAsStandalone();
  const ios = isIOSDevice();

  useEffect(() => {
    if (installed || dismissed) return;

    // iOS Safari: no beforeinstallprompt — show manual instructions instead
    if (ios) {
      setCanInstall(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setCanInstall(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Detect successful install
    window.addEventListener('appinstalled', () => {
      setCanInstall(false);
      setDeferredPrompt(null);
    });

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, [installed, dismissed, ios]);

  const install = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable';
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setCanInstall(false);
    return outcome;
  };

  const dismiss = () => {
    localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    setDismissed(true);
    setCanInstall(false);
  };

  return {
    canInstall: canInstall && !installed && !dismissed,
    isInstalled: installed,
    isIOS: ios,
    install,
    dismiss,
  };
};
