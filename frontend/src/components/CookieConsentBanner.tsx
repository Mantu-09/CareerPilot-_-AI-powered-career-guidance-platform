import React, { useState, useEffect } from 'react';
import { Cookie, X, CheckCircle, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

// Key must match the one read by the AdSense consent gate in index.html
const COOKIE_CONSENT_KEY = 'careerpilot_cookie_consent';

const CookieConsentBanner: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Show banner if user hasn't consented yet
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consent) {
      // Small delay so it doesn't pop up instantly on page load
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptAll = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
    setVisible(false);
    // Notify AdSense consent gate in index.html to load the script
    window.dispatchEvent(new Event('careerpilot:consent-accepted'));
  };

  const acceptEssential = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'essential');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      id="cookie-consent-banner"
      data-testid="cookie-consent-banner"
      className="fixed bottom-0 left-0 right-0 z-[9999] p-2 sm:p-4"
      role="dialog"
      aria-label="Cookie consent"
      aria-modal="false"
    >
      <div className="max-w-5xl mx-auto bg-white/95 dark:bg-gray-800/95 backdrop-blur-md rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
            {/* Message */}
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Cookie className="w-4 h-4 text-primary-600 dark:text-primary-400 flex-shrink-0 hidden sm:inline" />
              <p className="text-xs text-gray-700 dark:text-gray-300 leading-snug line-clamp-2 sm:line-clamp-none">
                We use cookies to improve experience and show relevant ads via Google AdSense.{' '}
                <Link to="/privacy-policy" className="text-primary-600 dark:text-primary-400 hover:underline font-medium inline-flex items-center gap-0.5">
                  Privacy Policy <ExternalLink className="w-3 h-3" />
                </Link>
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={acceptAll}
                className="px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg text-xs transition-colors text-center"
              >
                Accept All
              </button>
              <button
                onClick={acceptEssential}
                className="px-2.5 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-lg text-xs transition-colors text-center"
              >
                Essential Only
              </button>
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="px-1.5 py-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-[11px] underline transition-colors hidden sm:inline"
              >
                {showDetails ? 'Hide' : 'Details'}
              </button>
              <button
                onClick={acceptEssential}
                className="p-1 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 rounded transition-colors"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Details drawer (when opened) */}
          {showDetails && (
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              {[
                { name: 'Essential', desc: 'Authentication, security, preferences', required: true },
                { name: 'Analytics', desc: 'Google Analytics — usage statistics', required: false },
                { name: 'Advertising', desc: 'Google AdSense — personalized ads', required: false },
              ].map((c) => (
                <div key={c.name} className="bg-gray-50 dark:bg-gray-700/60 rounded-lg p-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{c.name}</span>
                    {c.required
                      ? <span className="text-green-600 dark:text-green-400 text-[10px] font-medium">Always on</span>
                      : <CheckCircle className="w-3.5 h-3.5 text-primary-500" />
                    }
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
