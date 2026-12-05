import React from 'react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../config/siteConfig';
import { Shield, Eye, Lock, Mail, Phone, FileText, Globe, Cookie, UserCheck } from 'lucide-react';

const PrivacyPolicyPage: React.FC = () => {
  const lastUpdated = SITE_CONFIG.policyLastUpdated;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-800 dark:from-primary-800 dark:to-gray-900 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 dark:bg-white/10 rounded-2xl mb-6">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
          <p className="text-primary-100 dark:text-primary-200 text-lg max-w-2xl mx-auto">
            We are committed to protecting your privacy and being transparent about how we collect, use, and share your information.
          </p>
          <p className="mt-4 text-sm text-primary-200 dark:text-primary-300">Last updated: {lastUpdated}</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">

          {/* Quick Nav */}
          <div className="bg-primary-50 dark:bg-primary-900/30 border-b border-primary-100 dark:border-primary-800 p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600 dark:text-primary-400" /> Table of Contents
            </h2>
            <ol className="list-decimal list-inside space-y-1 text-sm text-primary-700 dark:text-primary-300 columns-2">
              <li><a href="#information-we-collect" className="hover:underline">Information We Collect</a></li>
              <li><a href="#how-we-use" className="hover:underline">How We Use Information</a></li>
              <li><a href="#cookies" className="hover:underline">Cookies & Tracking</a></li>
              <li><a href="#google-adsense" className="hover:underline">Google AdSense & Ads</a></li>
              <li><a href="#sharing" className="hover:underline">Information Sharing</a></li>
              <li><a href="#data-security" className="hover:underline">Data Security</a></li>
              <li><a href="#your-rights" className="hover:underline">Your Rights</a></li>
              <li><a href="#grievance-officer" className="hover:underline">Grievance Officer</a></li>
              <li><a href="#children" className="hover:underline">Children's Privacy</a></li>
              <li><a href="#changes" className="hover:underline">Changes to Policy</a></li>
              <li><a href="#contact" className="hover:underline">Contact Us</a></li>
            </ol>
          </div>

          <div className="p-8 space-y-10 text-gray-700 dark:text-gray-300">

            {/* Intro */}
            <div>
              <p className="text-base leading-relaxed">
                {SITE_CONFIG.entityName} ("we", "us", or "our") operates <strong className="text-gray-900 dark:text-white">careerpilot.software</strong> (the "Service"). This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform. Please read this policy carefully. If you disagree with its terms, please discontinue use of the Service.
              </p>
            </div>

            {/* 1. Information We Collect */}
            <section id="information-we-collect" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Eye className="w-6 h-6 text-primary-600 dark:text-primary-400" /> 1. Information We Collect
              </h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">a) Information You Provide</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Account registration details (name, email address, password)</li>
                    <li>Profile information (education, career goals, location)</li>
                    <li>Assessment responses and career preferences</li>
                    <li>Messages and communications with teachers, counselors, or support</li>
                    <li>Payment information (processed securely via third-party payment gateways)</li>
                    <li>Content you upload or submit (photos, documents, reviews)</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">b) Automatically Collected Information</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Log data: IP address, browser type, pages visited, time spent</li>
                    <li>Device information: operating system, device identifiers</li>
                    <li>Usage data: features used, search queries, clicks</li>
                    <li>Location data (approximate, based on IP address)</li>
                    <li>Cookies and similar tracking technologies (see Section 3)</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">c) Information from Third Parties</h3>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Social login providers (Google OAuth) — name, email, profile picture</li>
                    <li>Analytics providers (Google Analytics)</li>
                    <li>Advertising partners (Google AdSense)</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* 2. How We Use */}
            <section id="how-we-use" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <UserCheck className="w-6 h-6 text-primary-600 dark:text-primary-400" /> 2. How We Use Your Information
              </h2>
              <p className="mb-3">We use the information we collect to:</p>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>Create and manage your account and provide personalized career guidance</li>
                <li>Match you with suitable teachers, counselors, and career resources</li>
                <li>Process payments and send transaction confirmations</li>
                <li>Improve our platform, features, and user experience</li>
                <li>Send you important service updates, notifications, and newsletters (with your consent)</li>
                <li>Conduct psychometric assessments and generate career recommendations</li>
                <li>Display relevant advertisements through Google AdSense</li>
                <li>Analyze usage patterns to improve our services</li>
                <li>Comply with legal obligations and enforce our Terms of Service</li>
                <li>Prevent fraud, abuse, and unauthorized access</li>
              </ul>
            </section>

            {/* 3. Cookies */}
            <section id="cookies" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Cookie className="w-6 h-6 text-primary-600 dark:text-primary-400" /> 3. Cookies & Tracking Technologies
              </h2>
              <p className="mb-4">We use cookies and similar tracking technologies to enhance your experience on CareerPilot.</p>
              <div className="space-y-3">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Essential Cookies</h3>
                  <p className="text-sm">Required for core functionality such as user authentication, session management, and security. These cannot be disabled.</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Analytics Cookies</h3>
                  <p className="text-sm">Used via Google Analytics to understand how users interact with our platform, helping us improve features and content.</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Advertising Cookies</h3>
                  <p className="text-sm">Set by Google AdSense to display relevant advertisements. These cookies track your browsing behavior across websites to personalize ads.</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Preference Cookies</h3>
                  <p className="text-sm">Remember your settings such as dark/light mode, language preference, and other personalization choices.</p>
                </div>
              </div>
              <p className="mt-4 text-sm">
                You can control cookies through your browser settings. Note that disabling certain cookies may affect the functionality of our service.
                Learn more in the <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 hover:underline">Google Chrome cookie guide</a>.
              </p>
            </section>

            {/* 4. Google AdSense */}
            <section id="google-adsense" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Globe className="w-6 h-6 text-primary-600 dark:text-primary-400" /> 4. Google AdSense & Third-Party Advertising
              </h2>
              <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl p-5 mb-4">
                <p className="text-sm text-blue-800 dark:text-blue-200 leading-relaxed">
                  We use <strong>Google AdSense</strong> to display advertisements on CareerPilot. Google AdSense uses cookies to serve ads based on your prior visits to our website and other sites on the Internet.
                </p>
              </div>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li><strong>Default-Denied Consent Mode v2 &amp; IAB TCF v2.3:</strong> All non-essential analytics and advertising signals remain set to <code>denied</code> by default across all regions until explicit consent is recorded. In the EEA, UK, and Switzerland, CareerPilot synchronizes with Google&apos;s certified IAB TCF v2.3 Consent Management Platform (effective March 1, 2026).</li>
                <li><strong>No Sensitive Student Data for Ad Targeting:</strong> Psychometric assessment responses, AI Career Advisor chat transcripts, saved college shortlists, study plans, and account contact fields (email, phone, name) are never transmitted to advertising networks or used for personalized advertising.</li>
                <li>Google uses advertising cookies only after valid consent on eligible public editorial pages, and you may withdraw consent at any time via our Cookie Policy or opt out at <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 hover:underline">Google Ad Settings</a></li>
                <li>You can also opt out via <a href="https://www.youronlinechoices.com" target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 hover:underline">Your Online Choices</a></li>
                <li>Google's use of advertising cookies is governed by <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 hover:underline">Google's Privacy Policy</a></li>
                <li>We do not have access to or control over cookies placed by Google AdSense</li>
              </ul>
              <p className="mt-4 text-sm">
                For more information about interest-based advertising and how to opt out, visit the
                <a href="https://thenai.org/how-to-opt-out/" target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 hover:underline ml-1">Network Advertising Initiative opt-out page</a>.
              </p>
            </section>

            {/* 5. Information Sharing */}
            <section id="sharing" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Lock className="w-6 h-6 text-primary-600 dark:text-primary-400" /> 5. Information Sharing & Disclosure
              </h2>
              <p className="mb-3">We do not sell, trade, or rent your personal information to third parties. We may share your information in these limited circumstances:</p>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li><strong className="text-gray-900 dark:text-white">Service Providers:</strong> With trusted partners who help us operate our platform (hosting, payments, analytics) — bound by confidentiality agreements</li>
                <li><strong className="text-gray-900 dark:text-white">Teachers & Counselors:</strong> Relevant profile information when you book or connect with a teacher or counselor through the platform</li>
                <li><strong className="text-gray-900 dark:text-white">Legal Requirements:</strong> When required by law, court order, or governmental authority</li>
                <li><strong className="text-gray-900 dark:text-white">Safety:</strong> To protect the rights, property, or safety of CareerPilot, our users, or the public</li>
                <li><strong className="text-gray-900 dark:text-white">Business Transfer:</strong> In connection with a merger, acquisition, or sale of assets (users will be notified)</li>
                <li><strong className="text-gray-900 dark:text-white">With Your Consent:</strong> For any other purpose with your explicit consent</li>
              </ul>
            </section>

            {/* 6. Data Security */}
            <section id="data-security" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Shield className="w-6 h-6 text-primary-600 dark:text-primary-400" /> 6. Data Security
              </h2>
              <p className="mb-3">
                We implement industry-standard security measures to protect your personal information:
              </p>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>SSL/TLS encryption for all data transmission</li>
                <li>Encrypted password storage using bcrypt hashing</li>
                <li>Firebase Authentication for secure user management</li>
                <li>Regular security audits and vulnerability assessments</li>
                <li>Access controls limiting who can access user data</li>
              </ul>
              <p className="mt-4 text-sm bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
                <strong className="text-yellow-800 dark:text-yellow-300">Note:</strong> No method of transmission over the Internet or electronic storage is 100% secure. While we strive to protect your data, we cannot guarantee absolute security.
              </p>
            </section>

            {/* 7. Your Rights */}
            <section id="your-rights" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <UserCheck className="w-6 h-6 text-primary-600 dark:text-primary-400" /> 7. Your Rights
              </h2>
              <p className="mb-3">You have the following rights regarding your personal data:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { title: 'Access', desc: 'Request a copy of your personal data we hold' },
                  { title: 'Correction', desc: 'Update or correct inaccurate personal information' },
                  { title: 'Deletion', desc: 'Request deletion of your account and personal data' },
                  { title: 'Portability', desc: 'Receive your data in a structured, machine-readable format' },
                  { title: 'Opt-out', desc: 'Unsubscribe from marketing emails at any time' },
                  { title: 'Restriction', desc: 'Request restriction of processing your personal data' },
                ].map(right => (
                  <div key={right.title} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">{right.title}</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{right.desc}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm">To exercise any of these rights, contact us at <a href={`mailto:${SITE_CONFIG.emails.privacy}`} className="text-primary-600 dark:text-primary-400 hover:underline">{SITE_CONFIG.emails.privacy}</a> or through your account Settings page.</p>
            </section>

                        {/* 8. Children and Minors */}
            <section id="children" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">8. Children's Privacy and Minors</h2>
              <p className="text-sm leading-relaxed mb-3">
                CareerPilot is designed for students and career seekers aged {SITE_CONFIG.minAge} and above. Public pages and guides can be read without an account. Public content is accessible without advertising personalization. The email sign-up form includes a minimum-age confirmation checkbox; CareerPilot does not currently verify dates of birth or operate a parental-consent workflow. New Google OAuth sign-ups also enforce the same {SITE_CONFIG.minAge}+ confirmation before an account is created. By using the platform, you agree to our <a href="/terms" className="text-primary-600 dark:text-primary-400 hover:underline">Terms of Service</a>, which set the minimum age at {SITE_CONFIG.minAge}. Users under 18 should use the platform with a parent or guardian&apos;s knowledge. We do not knowingly collect personal information from children under {SITE_CONFIG.minAge}. If you are a parent or guardian and believe a child under {SITE_CONFIG.minAge} has registered, please contact us via our <Link to="/contact" className="text-primary-600 dark:text-primary-400 hover:underline">Contact page</Link>, at <a href={`mailto:${SITE_CONFIG.emails.privacy}`} className="text-primary-600 dark:text-primary-400 hover:underline">{SITE_CONFIG.emails.privacy}</a>, or through our <a href="#grievance-officer" className="text-primary-600 dark:text-primary-400 hover:underline">Grievance Officer</a> and we will promptly delete the account and associated data.
              </p>
            </section>

            {/* 8A. AI Processors */}
            <section id="ai-processors" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">8A. AI and Third-Party Processors</h2>
              <p className="text-sm leading-relaxed mb-4">
                CareerPilot uses the following third-party services to operate the platform. Each acts as
                a data processor under our instructions:
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                      <th className="text-left px-4 py-3 font-semibold">Service</th>
                      <th className="text-left px-4 py-3 font-semibold">Provider</th>
                      <th className="text-left px-4 py-3 font-semibold">Purpose</th>
                      <th className="text-left px-4 py-3 font-semibold">Data Sent</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-600 dark:text-gray-400">
                    {[
                      { name: 'Gemini API', provider: 'Google', purpose: 'AI career guidance, roadmaps, chat', data: 'User messages, career profile data' },
                      { name: 'Groq API', provider: 'Groq Inc.', purpose: 'Fast AI inference for chat responses', data: 'User messages (no PII stored by Groq)' },
                      { name: 'Firebase', provider: 'Google', purpose: 'User authentication, Google OAuth login', data: 'Email, name, profile photo' },
                      { name: 'Razorpay', provider: 'Razorpay Software', purpose: 'Payment processing for Notes downloads', data: 'Order amount, email; card data handled by Razorpay — not by CareerPilot' },
                      { name: 'Cloudflare R2', provider: 'Cloudflare Inc.', purpose: 'Storage of handwritten Notes PDFs and thumbnails', data: 'Uploaded PDF files' },
                      { name: 'Cloudinary', provider: 'Cloudinary', purpose: 'Image storage and delivery (profile photos, accommodation images)', data: 'Uploaded images' },
                      { name: 'Supabase', provider: 'Supabase Inc.', purpose: 'Secondary database for Notes service', data: 'Notes metadata, user IDs' },
                      { name: 'Google Analytics 4', provider: 'Google', purpose: 'Usage analytics (with cookie consent)', data: 'Page views, events (anonymised)' },
                      { name: 'Google AdSense', provider: 'Google', purpose: 'Display advertising (with cookie consent)', data: 'Cookies for ad personalisation' },
                    ].map((row, i) => (
                      <tr key={i} className="border-t border-gray-100 dark:border-gray-700">
                        <td className="px-4 py-2.5 font-semibold text-gray-800 dark:text-gray-200">{row.name}</td>
                        <td className="px-4 py-2.5">{row.provider}</td>
                        <td className="px-4 py-2.5">{row.purpose}</td>
                        <td className="px-4 py-2.5">{row.data}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 8B. Data Retention */}
            <section id="retention" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">8B. Data Retention</h2>
              <p className="text-sm leading-relaxed mb-4">
                We retain your personal data for as long as your account is active or as needed to provide
                services. Specific retention periods:
              </p>
              <ul className="space-y-2 text-sm">
                {[
                  { item: 'Account data (name, email, profile)', period: 'Until account deletion request + 30 days grace period' },
                  { item: 'Authentication tokens (Firebase)', period: 'Session-based; Firebase managed (typically 1 hour, refresh token up to 1 year)' },
                  { item: 'Payment records (Razorpay order IDs)', period: '7 years (required by Indian GST regulations)' },
                  { item: 'Uploaded notes/files (Cloudflare R2)', period: 'Until deleted by uploader or account closure' },
                  { item: 'Usage/analytics data (Google Analytics)', period: '14 months (GA4 default, rolling)' },
                  { item: 'Log data (server access logs)', period: '90 days' },
                  { item: 'Cookie consent record (localStorage)', period: '12 months or until browser cleared' },
                ].map((row, i) => (
                  <li key={i} className="flex gap-2 bg-gray-50 dark:bg-gray-700 rounded-lg px-4 py-2.5">
                    <span className="font-semibold text-gray-900 dark:text-white w-64 flex-shrink-0">{row.item}:</span>
                    <span className="text-gray-600 dark:text-gray-400">{row.period}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                To request early deletion of your account and data, email{' '}
                <a href={`mailto:${SITE_CONFIG.emails.privacy}`} className="text-primary-600 dark:text-primary-400 hover:underline">{SITE_CONFIG.emails.privacy}</a>.
              </p>
            </section>

            {/* 8C. India DPDP Act 2023 */}
            <section id="dpdp" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">8C. India Digital Personal Data Protection Act, 2023</h2>
              <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-5 mb-4">
                <p className="text-sm text-orange-800 dark:text-orange-200 leading-relaxed">
                  CareerPilot is committed to compliance with the{' '}
                  <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong> of India.
                </p>
              </div>
              <p className="text-sm leading-relaxed mb-4">
                Under the DPDP Act, as a Data Fiduciary, CareerPilot:
              </p>
              <ul className="space-y-2 text-sm list-disc list-inside">
                <li>Processes personal data only for lawful purposes with your consent or other legitimate grounds</li>
                <li>Collects only the minimum personal data necessary for the stated purpose</li>
                <li>Provides you with a clear and itemised notice of what data is collected and why before collecting it</li>
                <li>Implements appropriate security safeguards to protect personal data</li>
                <li>Deletes personal data when the purpose for which it was collected is fulfilled, or when you withdraw consent</li>
              </ul>
              <div className="mt-4 space-y-2 text-sm">
                <p className="font-semibold text-gray-900 dark:text-white">Your rights as a Data Principal:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li><strong>Right to information</strong> — know what personal data we hold about you</li>
                  <li><strong>Right to correction and erasure</strong> — correct inaccurate data or request deletion</li>
                  <li><strong>Right to grievance redressal</strong> — raise a complaint with our Grievance Officer</li>
                  <li><strong>Right to nominate</strong> — nominate another individual to exercise your rights in case of death or incapacity</li>
                  <li><strong>Right to withdraw consent</strong> — withdraw consent at any time (note: withdrawal does not affect prior processing)</li>
                </ul>
              </div>
            </section>

            {/* Grievance Officer */}
            <section id="grievance-officer" className="scroll-mt-28 lg:scroll-mt-32 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl p-6">
              <span id="grievance" className="sr-only scroll-mt-28 lg:scroll-mt-32" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Grievance Officer</h2>
              <p className="text-sm mb-4 leading-relaxed">
                In accordance with the Information Technology Act, 2000, the Information Technology
                (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 (Rule 3(2)),
                and the Digital Personal Data Protection Act, 2023, you may submit statutory complaints
                or grievances to our designated Grievance Officer:
              </p>
              <div className="space-y-3 text-sm">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-yellow-200 dark:border-yellow-700 space-y-1.5">
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    <strong className="text-gray-900 dark:text-white">Name:</strong> {SITE_CONFIG.grievanceOfficer.name}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    <strong className="text-gray-900 dark:text-white">Role:</strong> {SITE_CONFIG.grievanceOfficer.role}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    <strong className="text-gray-900 dark:text-white">Entity:</strong> {SITE_CONFIG.entityName}, {SITE_CONFIG.address.country}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    <strong className="text-gray-900 dark:text-white">Email:</strong>{' '}
                    <a href={`mailto:${SITE_CONFIG.grievanceOfficer.email}`} className="text-primary-600 dark:text-primary-400 hover:underline">
                      {SITE_CONFIG.grievanceOfficer.email}
                    </a>
                  </p>
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    <strong className="text-gray-900 dark:text-white">Address:</strong> {SITE_CONFIG.grievanceOfficer.address}
                  </p>
                  <p className="text-gray-600 dark:text-gray-300 text-xs pt-2 border-t border-yellow-100 dark:border-yellow-800/60">
                    Complaints are acknowledged within 24 hours and resolved within 15 days of receipt.
                  </p>
                </div>
              </div>
            </section>

            {/* 9. Changes */}
            <section id="changes" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">9. Changes to This Policy</h2>
              <p className="text-sm leading-relaxed">
                We may update this Privacy Policy from time to time to reflect changes in our practices, legal requirements, or service updates. We will notify you of significant changes by:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm mt-3">
                <li>Posting the updated policy on this page with a new "Last Updated" date</li>
                <li>Sending an email notification to registered users for material changes</li>
                <li>Displaying a prominent notice within the app</li>
              </ul>
              <p className="mt-3 text-sm">Your continued use of CareerPilot after changes become effective constitutes your acceptance of the revised policy.</p>
            </section>

            {/* 10. Contact */}
            <section id="contact" className="scroll-mt-28 lg:scroll-mt-32 bg-gradient-to-br from-primary-50 to-blue-50 dark:from-primary-900/30 dark:to-blue-900/30 rounded-2xl p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Mail className="w-6 h-6 text-primary-600 dark:text-primary-400" /> 10. Contact Us
              </h2>
              <p className="text-sm mb-4">If you have any questions, concerns, or requests regarding this Privacy Policy or your personal data, please contact us:</p>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Privacy Inquiries</p>
                    <a href={`mailto:${SITE_CONFIG.emails.privacy}`} className="text-primary-600 dark:text-primary-400 hover:underline font-medium">{SITE_CONFIG.emails.privacy}</a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">General Support</p>
                    <a href={`mailto:${SITE_CONFIG.emails.support}`} className="text-primary-600 dark:text-primary-400 hover:underline font-medium">{SITE_CONFIG.emails.support}</a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Globe className="w-5 h-5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Website</p>
                    <a href="https://careerpilot.software" className="text-primary-600 dark:text-primary-400 hover:underline font-medium">careerpilot.software</a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-primary-600 dark:text-primary-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Address</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{SITE_CONFIG.fullEntityString}</p>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                We aim to acknowledge general support requests within 3 business days. For statutory complaints, see the{' '}
                <a href="#grievance-officer" className="text-primary-600 dark:text-primary-400 hover:underline">Grievance Officer</a> section above.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;

