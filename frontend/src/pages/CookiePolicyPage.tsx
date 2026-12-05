import { SITE_CONFIG } from '../config/siteConfig';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, Settings, BarChart, Megaphone, Shield, CheckCircle, X, Mail } from 'lucide-react';

const COOKIE_CONSENT_KEY = 'careerpilot_cookie_consent';

const CookiePolicyPage: React.FC = () => {
  const lastUpdated = SITE_CONFIG.policyLastUpdated;
  const [consentStatus, setConsentStatus] = useState<string>('not set');

  useEffect(() => {
    try {
      const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (stored) {
        React.startTransition(() => {
          setConsentStatus(stored);
        });
      }
    } catch {}
  }, []);

  const resetConsent = () => {
    localStorage.removeItem(COOKIE_CONSENT_KEY);
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
      });
    }
    setConsentStatus('not set');
    window.dispatchEvent(new Event('careerpilot:consent-essential'));
    // Reload so the cookie banner reappears without active analytics/ad scripts
    window.location.reload();
  };

  const cookieCategories = [
    {
      icon: Shield,
      color: 'green',
      name: 'Essential Cookies',
      required: true,
      examples: [
        { name: 'careerpilot_cookie_consent', purpose: 'Stores your cookie consent preference', expires: '1 year', type: 'localStorage key' },
        { name: 'pwa_prompt_shown_at', purpose: 'Throttles the PWA install prompt to once per week', expires: '7 days', type: 'localStorage key' },
        { name: 'pwa_prompt_dismissed', purpose: 'Records if you permanently dismissed the install prompt', expires: 'Persistent', type: 'localStorage key' },
        { name: 'Firebase Auth Token', purpose: 'Keeps you signed in across sessions', expires: 'Session / Firebase-managed', type: 'IndexedDB / Cookie' },
      ],
      description:
        'These cookies and local storage entries are required for the platform to function. They handle authentication, your consent record, and app install settings. They cannot be disabled without breaking core features.',
    },
    {
      icon: BarChart,
      color: 'blue',
      name: 'Analytics Cookies',
      required: false,
      examples: [
        { name: '_ga, _ga_*', purpose: 'Google Analytics 4 — identifies unique visitors and sessions for traffic analysis', expires: '2 years', type: 'Cookie' },
        { name: '_gid', purpose: 'Google Analytics — distinguishes users', expires: '24 hours', type: 'Cookie' },
      ],
      description:
        'Set by Google Analytics (GA4) with measurement ID G-BMRTGJ05V0 only after you explicitly accept non-essential cookies (Consent Mode v2 analytics_storage remains denied by default). Data is aggregated and CareerPilot never transmits student contact details, assessment answers, or AI chat transcripts to GA4.',
    },
    {
      icon: Megaphone,
      color: 'purple',
      name: 'Advertising Cookies',
      required: false,
      examples: [
        { name: '__gads, __gpi', purpose: 'Google AdSense — ad frequency capping and fraud prevention', expires: '13 months', type: 'Cookie' },
        { name: 'IDE', purpose: 'DoubleClick — personalised ad targeting across sites', expires: '13 months', type: 'Cookie' },
        { name: 'DSID', purpose: 'Google — ad delivery across Google Display Network', expires: '2 weeks', type: 'Cookie' },
      ],
      description:
        'Set by Google AdSense (publisher ID ca-pub-4743582274674079) strictly after explicit consent on eligible public editorial pages, and governed by Consent Mode v2 and Google\'s certified IAB TCF v2.3 CMP (effective March 1, 2026) in the EEA, UK, and Switzerland. You may withdraw consent at any time using "Reset consent" above to pause ad requests and remove ad containers immediately.',
    },
    {
      icon: Settings,
      color: 'gray',
      name: 'Preference Cookies',
      required: false,
      examples: [
        { name: 'theme (localStorage)', purpose: 'Stores your dark/light mode preference', expires: 'Persistent', type: 'localStorage key' },
      ],
      description:
        'These store your personalisation preferences such as colour theme (dark or light mode). They improve your experience on return visits.',
    },
  ];

  const colorMap: Record<string, string> = {
    green: 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400',
    blue: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400',
    purple: 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400',
    gray: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400',
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-6">
            <Cookie className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Cookie Policy</h1>
          <p className="text-indigo-100 text-lg max-w-2xl mx-auto">
            A full explanation of every cookie and local storage entry we use on CareerPilot,
            why we use them, and how to manage your preferences.
          </p>
          <p className="mt-4 text-sm text-indigo-200">Last updated: {lastUpdated}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">

          {/* Consent status */}
          <div className="bg-indigo-50 dark:bg-indigo-900/30 border-b border-indigo-100 dark:border-indigo-800 p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Your Current Consent</h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
                consentStatus === 'accepted'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
                  : consentStatus === 'essential'
                  ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
              }`}>
                {consentStatus === 'accepted' && <CheckCircle className="w-4 h-4" />}
                {consentStatus === 'essential' && <Shield className="w-4 h-4" />}
                {consentStatus === 'not set' && <Cookie className="w-4 h-4" />}
                {consentStatus === 'accepted' ? 'All cookies accepted' :
                 consentStatus === 'essential' ? 'Essential cookies only' :
                 'No preference recorded'}
              </span>
              <button
                onClick={resetConsent}
                className="inline-flex items-center gap-1.5 text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <X className="w-3.5 h-3.5" />
                Reset consent &amp; show cookie banner again
              </button>
            </div>
          </div>

          <div className="p-8 space-y-8 text-gray-700 dark:text-gray-300">

            {/* Intro */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">What Are Cookies?</h2>
              <p className="text-sm leading-relaxed mb-3">
                Cookies are small text files placed on your device by a website when you visit it. CareerPilot also uses
                <strong> browser localStorage and IndexedDB</strong> to store certain data locally on your device. Both
                cookies and local storage are used to make the platform work, remember your preferences, analyse usage,
                and (with your consent) serve relevant advertisements.
              </p>
              <p className="text-sm leading-relaxed">
                When you visit CareerPilot for the first time, a consent banner will ask for your permission before
                non-essential cookies are set. Essential cookies are set automatically as they are required for the
                platform to function.
              </p>
            </section>

            {/* Category cards */}
            {cookieCategories.map((cat) => {
              const Icon = cat.icon;
              return (
                <section key={cat.name}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[cat.color]}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-gray-900 dark:text-white">{cat.name}</h2>
                      {cat.required && (
                        <span className="text-xs text-green-600 dark:text-green-400 font-medium">Always active</span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed mb-4">{cat.description}</p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                      <thead>
                        <tr className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                          <th className="text-left px-4 py-2.5 font-semibold">Name</th>
                          <th className="text-left px-4 py-2.5 font-semibold">Purpose</th>
                          <th className="text-left px-4 py-2.5 font-semibold">Expires</th>
                          <th className="text-left px-4 py-2.5 font-semibold">Type</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cat.examples.map((ex, i) => (
                          <tr key={i} className="border-t border-gray-100 dark:border-gray-700">
                            <td className="px-4 py-2.5 font-mono text-gray-800 dark:text-gray-200 whitespace-nowrap">{ex.name}</td>
                            <td className="px-4 py-2.5 text-gray-600 dark:text-gray-400">{ex.purpose}</td>
                            <td className="px-4 py-2.5 text-gray-600 dark:text-gray-400 whitespace-nowrap">{ex.expires}</td>
                            <td className="px-4 py-2.5 text-gray-600 dark:text-gray-400 whitespace-nowrap">{ex.type}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            })}

            {/* How to manage */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">How to Manage Your Cookie Preferences</h2>

              <div className="space-y-4">
                <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">On CareerPilot</h3>
                  <p className="text-sm">
                    Click <strong>"Reset consent"</strong> above to withdraw your current consent and see the cookie
                    banner again. You can then choose "Essential Only" to block analytics and advertising cookies.
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">In Your Browser</h3>
                  <p className="text-sm mb-2">
                    You can delete or block cookies at any time using your browser settings. Note that blocking
                    essential cookies may prevent you from signing in or using some features.
                  </p>
                  <ul className="text-sm space-y-1 text-indigo-600 dark:text-indigo-400">
                    <li><a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="hover:underline">Chrome — Manage cookies</a></li>
                    <li><a href="https://support.mozilla.org/en-US/kb/clear-cookies-and-site-data-firefox" target="_blank" rel="noopener noreferrer" className="hover:underline">Firefox — Clear cookies</a></li>
                    <li><a href="https://support.apple.com/en-in/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer" className="hover:underline">Safari — Manage cookies</a></li>
                  </ul>
                </div>

                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Google Ad Personalisation</h3>
                  <p className="text-sm">
                    To opt out of personalised Google ads across all websites (not just CareerPilot), visit{' '}
                    <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-purple-600 dark:text-purple-400 hover:underline">
                      Google Ad Settings
                    </a>
                    {' '}or{' '}
                    <a href="https://thenai.org/how-to-opt-out/" target="_blank" rel="noopener noreferrer" className="text-purple-600 dark:text-purple-400 hover:underline">
                      NAI Opt-Out
                    </a>.
                    Non-personalised ads will still be shown to support free access to our platform.
                  </p>
                </div>
              </div>
            </section>

            {/* Third-party controllers */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Third-Party Cookie Controllers</h2>
              <p className="text-sm mb-4">
                Some cookies on CareerPilot are set by third-party services we use. Each has its own privacy policy:
              </p>
              <ul className="space-y-2 text-sm">
                {[
                  { name: 'Google Analytics', url: 'https://policies.google.com/privacy' },
                  { name: 'Google AdSense / DoubleClick', url: 'https://policies.google.com/technologies/ads' },
                  { name: 'Firebase (Google)', url: 'https://firebase.google.com/support/privacy' },
                ].map(tp => (
                  <li key={tp.name} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                    <a href={tp.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                      {tp.name} Privacy Policy
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            {/* Changes */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Changes to This Policy</h2>
              <p className="text-sm leading-relaxed">
                We may update this Cookie Policy to reflect changes in the cookies we use or to comply with changes
                in applicable law. The "Last updated" date at the top of this page reflects the most recent revision.
                Material changes will be communicated via the in-app consent banner on your next visit.
              </p>
            </section>

            {/* Contact */}
            <section className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Mail className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Questions About Cookies
              </h2>
              <p className="text-sm mb-3">
                For any questions about our use of cookies or this policy, contact us at:
              </p>
              <a href={`mailto:${SITE_CONFIG.emails.primary}`} className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm font-medium">
                {SITE_CONFIG.emails.primary}
              </a>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                See also our full <Link to="/privacy-policy" className="text-indigo-600 dark:text-indigo-400 hover:underline">Privacy Policy</Link>{' '}
                and <Link to="/terms" className="text-indigo-600 dark:text-indigo-400 hover:underline">Terms of Service</Link>.
              </p>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
};

export default CookiePolicyPage;
