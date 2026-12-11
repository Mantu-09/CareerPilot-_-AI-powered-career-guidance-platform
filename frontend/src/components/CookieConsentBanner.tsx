import React, { useState, useEffect } from 'react';
import { Cookie, X, CheckCircle, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ADS_ENABLED } from '../seo/adAllowList';

const COOKIE_CONSENT_KEY = 'careerpilot_cookie_consent';

const CookieConsentBanner: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const syncConsentSignals = (granted: boolean, { notify }: { notify: boolean }) => {
    const val = granted ? 'accepted' : 'essential';
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, val);
    } catch {}
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: granted ? 'granted' : 'denied',
        ad_user_data: granted ? 'granted' : 'denied',
        ad_personalization: granted ? 'granted' : 'denied',
        analytics_storage: granted ? 'granted' : 'denied',
      });
    }
    if (typeof window !== 'undefined') {
      try {
        (window as any).adsbygoogle = (window as any).adsbygoogle || [];
        (window as any).adsbygoogle.pauseAdRequests = granted ? 0 : 1;
        (window as any).adsbygoogle.requestNonPersonalizedAds = granted ? 0 : 1;
      } catch {}
    }
    if (notify && typeof window !== 'undefined') {
      window.dispatchEvent(new Event(granted ? 'careerpilot:consent-accepted' : 'careerpilot:consent-essential'));
    }
  };

  useEffect(() => {
    try {
      const checkCustomFallback = () => {
        try {
          const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
          setVisible(!consent);
        } catch {
          setVisible(false);
        }
      };

      // If a Google-certified IAB TCF v2.3 CMP (effective March 1, 2026) is loaded,
      // avoid stacking banners while the CMP UI is active and synchronize purpose + Google
      // vendor (755) consent state directly with gtag and CareerPilot runtime events.
      if (typeof window !== 'undefined' && typeof (window as any).__tcfapi === 'function') {
        let listenerId: number | undefined;
        (window as any).__tcfapi('addEventListener', 2, (tcData: any, success: boolean) => {
          if (!success || !tcData) {
            checkCustomFallback();
            return;
          }
          if (typeof tcData.listenerId === 'number') {
            listenerId = tcData.listenerId;
          }
          if (tcData.eventStatus === 'cmpuishown') {
            setVisible(false);
            return;
          }
          if (tcData.gdprApplies === false) {
            checkCustomFallback();
            return;
          }
          if (tcData.eventStatus === 'useractioncomplete' || tcData.eventStatus === 'tcloaded') {
            const purposes = tcData?.purpose?.consents || {};
            const vendorConsents = tcData?.vendor?.consents || {};
            const hasGoogleVendor = vendorConsents[755] !== false && vendorConsents['755'] !== false;
            const granted = Boolean(
              tcData.tcString &&
                purposes[1] &&
                purposes[3] &&
                purposes[4] &&
                hasGoogleVendor
            );
            syncConsentSignals(granted, { notify: true });
            setVisible(false);
          }
        });
        return () => {
          if (typeof listenerId === 'number' && typeof (window as any).__tcfapi === 'function') {
            try {
              (window as any).__tcfapi('removeEventListener', 2, () => {}, listenerId);
            } catch {}
          }
        };
      }

      checkCustomFallback();

      const onOpenSettings = () => setVisible(true);
      window.addEventListener('careerpilot:open-cookie-settings', onOpenSettings);
      return () => window.removeEventListener('careerpilot:open-cookie-settings', onOpenSettings);
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const acceptAll = () => {
    syncConsentSignals(true, { notify: true });
    setVisible(false);
  };

  const acceptEssential = () => {
    syncConsentSignals(false, { notify: true });
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      id="cookie-consent-banner"
      data-testid="cookie-consent-banner"
      className="fixed bottom-0 left-0 right-0 z-[9999] p-2 sm:p-3 pointer-events-none"
      role="dialog"
      aria-label="Cookie consent"
      aria-modal="false"
    >
      <div className="pointer-events-auto max-w-4xl mx-auto bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-2.5 sm:p-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Cookie className="w-4 h-4 text-primary-600 dark:text-primary-400 flex-shrink-0 hidden sm:inline" />
              <p className="text-xs text-gray-700 dark:text-gray-300 leading-snug">
                {ADS_ENABLED
                  ? 'We use cookies for essential functionality, analytics, and ad personalization. '
                  : 'We use essential cookies and analytics to understand platform usage. '}
                <Link to="/cookie-policy" className="text-primary-600 dark:text-primary-400 hover:underline font-medium inline-flex items-center gap-0.5">
                  Cookie Policy <ExternalLink className="w-3 h-3" />
                </Link>
              </p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={acceptAll}
                className="px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg text-xs transition-colors"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={acceptEssential}
                className="px-2.5 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-lg text-xs transition-colors"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() => setShowDetails(!showDetails)}
                className="px-1.5 py-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-[11px] underline transition-colors hidden sm:inline"
              >
                {showDetails ? 'Hide' : 'Details'}
              </button>
              <button
                type="button"
                onClick={acceptEssential}
                className="p-1 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 rounded transition-colors"
                aria-label="Dismiss cookie banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {showDetails && (
            <div className="mt-2.5 pt-2.5 border-t border-gray-200 dark:border-gray-700 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              {[
                { name: 'Essential', desc: 'Authentication, security, preferences', required: true },
                { name: 'Analytics', desc: 'Google Analytics — usage statistics', required: false },
                { name: 'Advertising', desc: ADS_ENABLED ? 'Google AdSense — personalized ads' : 'Inactive until ads are enabled', required: false },
              ].map((c) => (
                <div key={c.name} className="bg-gray-50 dark:bg-gray-700/60 rounded-lg p-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{c.name}</span>
                    {c.required
                      ? <span className="text-green-600 dark:text-green-400 text-[10px] font-medium">Always on</span>
                      : <CheckCircle className="w-3.5 h-3.5 text-primary-500" />}
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 text-[11px]">{c.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CookieConsentBanner;
