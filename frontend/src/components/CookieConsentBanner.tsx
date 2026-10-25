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
      className="fixed bottom-0 left-0 right-0 z-[9999] p-2.5 sm:p-4 md:p-6"
      role="dialog"
      aria-label="Cookie consent"
      aria-modal="false"
    >
      <div className="max-w-5xl mx-auto bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-3.5 sm:p-5 md:p-6">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-2 sm:mb-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary-100 dark:bg-primary-900/40 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
                <Cookie className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white text-sm sm:text-base">
                  We use cookies 🍪
                </h2>
                <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
                  To improve your experience and show relevant ads
                </p>
              </div>
            </div>
            <button
              onClick={acceptEssential}
              className="p-1 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg transition-colors flex-shrink-0"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mb-3 sm:mb-4 leading-relaxed">
            CareerPilot uses cookies and similar technologies to enhance your experience, analyze traffic, and display personalized advertisements via{' '}
            <strong className="text-gray-800 dark:text-gray-200">Google AdSense</strong>.
            By clicking "Accept All", you consent to our use of cookies.{' '}
            <Link to="/privacy-policy" className="text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-0.5">
              Privacy Policy <ExternalLink className="w-3 h-3" />
            </Link>
          </p>

          {/* Details toggle */}
          {showDetails && (
            <div className="mb-3 sm:mb-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              {[
                { name: 'Essential', desc: 'Authentication, security, preferences', required: true },
                { name: 'Analytics', desc: 'Google Analytics — usage statistics', required: false },
                { name: 'Advertising', desc: 'Google AdSense — personalized ads', required: false },
              ].map((c) => (
                <div key={c.name} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-2.5 sm:p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{c.name}</span>
                    {c.required
                      ? <span className="text-green-600 dark:text-green-400 text-[10px] font-medium">Always on</span>
                      : <CheckCircle className="w-3.5 h-3.5 text-primary-500" />
                    }
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 text-[11px] sm:text-xs">{c.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-row flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3">
            <button
              onClick={acceptAll}
              className="flex-1 sm:flex-initial px-4 sm:px-6 py-2 bg-primary-600 hover:bg-primary-700 dark:hover:bg-primary-500 text-white font-semibold rounded-lg sm:rounded-xl text-xs sm:text-sm transition-colors text-center"
            >
              Accept All Cookies
            </button>
            <button
              onClick={acceptEssential}
              className="flex-1 sm:flex-initial px-4 sm:px-6 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-lg sm:rounded-xl text-xs sm:text-sm transition-colors text-center"
            >
              Essential Only
            </button>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="w-full sm:w-auto px-2 py-1 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 text-xs underline-offset-2 hover:underline transition-colors text-center"
            >
              {showDetails ? 'Hide details' : 'Cookie details'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsentBanner;
