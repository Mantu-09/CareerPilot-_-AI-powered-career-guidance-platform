import React from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { FileText, Users, AlertTriangle, Shield, Globe, Mail, Scale, BookOpen, XCircle, CheckCircle } from 'lucide-react';

const TermsOfServicePage: React.FC = () => {
  const lastUpdated = SITE_CONFIG.policyLastUpdated;
  const effectiveDate = SITE_CONFIG.effectiveDate;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 dark:from-gray-900 dark:to-black text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl mb-6">
            <Scale className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Terms of Service</h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Please read these terms carefully before using CareerPilot. By using our platform, you agree to be bound by these terms.
          </p>
          <div className="mt-4 flex items-center justify-center gap-6 text-sm text-gray-400">
            <span>Effective: {effectiveDate}</span>
            <span>•</span>
            <span>Last updated: {lastUpdated}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">

          {/* Quick Nav */}
          <div className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" /> Table of Contents
            </h2>
            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700 dark:text-gray-300 columns-2">
              <li><a href="#acceptance" className="hover:underline">Acceptance of Terms</a></li>
              <li><a href="#description" className="hover:underline">Description of Service</a></li>
              <li><a href="#eligibility" className="hover:underline">Eligibility</a></li>
              <li><a href="#accounts" className="hover:underline">User Accounts</a></li>
              <li><a href="#acceptable-use" className="hover:underline">Acceptable Use</a></li>
              <li><a href="#content" className="hover:underline">User Content</a></li>
              <li><a href="#payments" className="hover:underline">Payments & Refunds</a></li>
              <li><a href="#advertising" className="hover:underline">Advertising</a></li>
              <li><a href="#ip" className="hover:underline">Intellectual Property</a></li>
              <li><a href="#termination" className="hover:underline">Termination</a></li>
              <li><a href="#disclaimers" className="hover:underline">Disclaimers</a></li>
              <li><a href="#contact-terms" className="hover:underline">Contact</a></li>
            </ol>
          </div>

          <div className="p-8 space-y-10 text-gray-700 dark:text-gray-300">

            {/* Intro */}
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-5">
              <p className="text-sm text-yellow-800 dark:text-yellow-200 leading-relaxed">
                <strong>Important:</strong> These Terms of Service ("Terms") constitute a legally binding agreement between you and {SITE_CONFIG.entityName} ("we", "us", or "our") governing your access to and use of <strong>careerpilot.software</strong> and all related services, features, content, and applications (collectively, the "Service"). By accessing or using the Service, you agree to these Terms in full.
              </p>
            </div>

            {/* 1. Acceptance */}
            <section id="acceptance" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" /> 1. Acceptance of Terms
              </h2>
              <p className="text-sm leading-relaxed mb-3">
                By accessing or using CareerPilot, you confirm that:
              </p>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>You have read, understood, and agree to be bound by these Terms</li>
                <li>You meet the minimum age of {SITE_CONFIG.minAge} set by these Terms (and, if under 18, are using CareerPilot with a parent or legal guardian&apos;s knowledge)</li>
                <li>You have the legal capacity to enter into a binding agreement</li>
                <li>You agree to our <a href="/privacy-policy" className="text-primary-600 dark:text-primary-400 hover:underline">Privacy Policy</a>, which is incorporated into these Terms</li>
              </ul>
              <p className="mt-3 text-sm">If you do not agree to these Terms, you must not use the Service.</p>
            </section>

            {/* 2. Description */}
            <section id="description" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" /> 2. Description of Service
              </h2>
              <p className="text-sm leading-relaxed mb-3">
                CareerPilot is an AI-powered career guidance platform designed for Indian students. The Service includes:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  'AI-powered career guidance and roadmap generation',
                  'Psychometric and career aptitude assessments',
                  'Directory of teachers and tutors',
                  'Career counselor discovery and booking',
                  'College finder and comparison tools',
                  'Previous year exam paper library',
                  'PG, hostel, and accommodation search (FindPG)',
                  'Roommate matching (RentMate)',
                  'Job and internship listings',
                  'Coaching institute directory',
                  'Study planner and group study features',
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2 bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                    <CheckCircle className="w-4 h-4 text-green-500 dark:text-green-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{item}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm">We reserve the right to modify, suspend, or discontinue any part of the Service at any time with reasonable notice.</p>
            </section>

            {/* 3. Eligibility */}
            <section id="eligibility" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" /> 3. Eligibility
              </h2>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>Public pages can be read without an account; by using the platform you agree to these Terms, which set the minimum age at {SITE_CONFIG.minAge}. The email sign-up form includes a minimum-age confirmation checkbox, and CareerPilot does not currently verify dates of birth or operate a parental-consent workflow</li>
                <li>Users under 18 should use CareerPilot with a parent or guardian&apos;s knowledge</li>
                <li>Teachers, counselors, and PG owners must be 18+ and provide accurate professional information</li>
                <li>You must not have been previously banned or removed from the Service</li>
                <li>Corporate or organizational accounts require authorization from a legal representative</li>
              </ul>
            </section>

            {/* 4. Accounts */}
            <section id="accounts" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" /> 4. User Accounts
              </h2>
              <div className="space-y-4 text-sm">
                <p>When you create an account, you agree to:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Provide accurate, current, and complete registration information</li>
                  <li>Maintain and update your information to keep it accurate</li>
                  <li>Keep your password confidential and not share it with others</li>
                  <li>Notify us immediately of any unauthorized account access at <a href={`mailto:${SITE_CONFIG.emails.support}`} className="text-primary-600 dark:text-primary-400 hover:underline">{SITE_CONFIG.emails.support}</a></li>
                  <li>Accept responsibility for all activity that occurs under your account</li>
                  <li>Not create multiple accounts to circumvent bans or restrictions</li>
                </ul>
                <p>We reserve the right to suspend or terminate accounts that violate these Terms or that remain inactive for extended periods.</p>
              </div>
            </section>

            {/* 5. Acceptable Use */}
            <section id="acceptable-use" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <XCircle className="w-6 h-6 text-red-600 dark:text-red-400" /> 5. Acceptable Use Policy
              </h2>
              <p className="text-sm mb-3">You agree NOT to use CareerPilot to:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  'Post false, misleading, or fraudulent content',
                  'Impersonate any person or entity',
                  'Collect or harvest user data without consent',
                  'Send unsolicited communications (spam)',
                  'Upload malware, viruses, or harmful code',
                  'Violate any applicable law or regulation',
                  'Infringe on intellectual property rights',
                  'Engage in unauthorized commercial activities',
                  'Attempt to hack, disrupt, or overload our servers',
                  'Circumvent access controls or security measures',
                  'Post adult, violent, or discriminatory content',
                  'Manipulate reviews or ratings fraudulently',
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900 rounded-lg p-3">
                    <XCircle className="w-4 h-4 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{item}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm">Violations may result in immediate account termination and potential legal action.</p>
            </section>

            {/* 6. Content */}
            <section id="content" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FileText className="w-6 h-6 text-orange-600 dark:text-orange-400" /> 6. User Content
              </h2>
              <div className="space-y-3 text-sm">
                <p>You retain ownership of content you submit to CareerPilot. By submitting content, you grant us a non-exclusive, worldwide, royalty-free license to use, display, and distribute your content solely for operating and improving the Service.</p>
                <p>You represent and warrant that:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>You own or have the right to submit the content</li>
                  <li>The content does not violate any third-party rights</li>
                  <li>The content complies with these Terms and applicable laws</li>
                </ul>
                <p>We reserve the right to remove any content that violates these Terms without prior notice.</p>
              </div>
            </section>

            {/* 7. Payments */}
            <section id="payments" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Scale className="w-6 h-6 text-green-600 dark:text-green-400" /> 7. Payments & Refunds
              </h2>
              <div className="space-y-3 text-sm">
                <p>Certain features of CareerPilot require payment. By making a purchase:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>You agree to pay all applicable fees as described at time of purchase</li>
                  <li>Payments are processed by secure third-party payment gateways</li>
                  <li>All fees are in Indian Rupees (INR) unless otherwise stated</li>
                  <li>Subscription fees are billed in advance on a recurring basis</li>
                </ul>
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 mt-3">
                  <h4 className="font-semibold text-green-900 dark:text-green-200 mb-1">Refund Policy</h4>
                  <p>Refund requests must be made within 7 days of purchase. Session bookings with teachers or counselors that have been completed are non-refundable. For disputes, contact <a href={`mailto:${SITE_CONFIG.emails.billing}`} className="text-primary-600 dark:text-primary-400 hover:underline">{SITE_CONFIG.emails.billing}</a>.</p>
                </div>
              </div>
            </section>

            {/* 8. Advertising */}
            <section id="advertising" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Globe className="w-6 h-6 text-blue-600 dark:text-blue-400" /> 8. Advertising
              </h2>
              <div className="text-sm space-y-3">
                <p>CareerPilot displays advertisements served by Google AdSense and other third-party advertising networks. By using the Service, you acknowledge and agree that:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Advertisements may be displayed on pages throughout the platform</li>
                  <li>Ads are served by third parties and we are not responsible for their content</li>
                  <li>Third-party advertisers may use cookies to serve personalized ads</li>
                  <li>You can opt out of personalized advertising through your browser or ad network settings</li>
                </ul>
                <p>We do not endorse any products or services advertised on our platform through third-party ads.</p>
              </div>
            </section>

            {/* 9. IP */}
            <section id="ip" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Shield className="w-6 h-6 text-gray-600 dark:text-gray-400" /> 9. Intellectual Property
              </h2>
              <div className="text-sm space-y-3">
                <p>The CareerPilot platform, including its design, code, AI models, content, logos, and trademarks, are owned by CareerPilot and protected by applicable intellectual property laws. You may not:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Copy, reproduce, or distribute our proprietary content without permission</li>
                  <li>Reverse engineer or decompile any part of the Service</li>
                  <li>Use our trademarks or branding without written consent</li>
                  <li>Create derivative works based on our platform</li>
                </ul>
              </div>
            </section>

            {/* 10. Termination */}
            <section id="termination" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" /> 10. Termination
              </h2>
              <div className="text-sm space-y-3">
                <p>Either party may terminate this agreement at any time:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>You may delete your account at any time from Settings → Account → Delete Account</li>
                  <li>We may suspend or terminate your account for Terms violations, fraudulent activity, or legal requirements</li>
                  <li>Upon termination, your right to access the Service ceases immediately</li>
                  <li>We may retain certain data as required by law or for legitimate business purposes</li>
                </ul>
              </div>
            </section>

            {/* 11. Disclaimers */}
            <section id="disclaimers" className="scroll-mt-28 lg:scroll-mt-32">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" /> 11. Disclaimers & Limitation of Liability
              </h2>
              <div className="text-sm space-y-3">
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                  <p className="font-semibold text-red-900 dark:text-red-200 mb-2">Disclaimer of Warranties</p>
                  <p>The Service is provided "AS IS" and "AS AVAILABLE" without warranties of any kind. We do not guarantee that career guidance provided through the platform will result in specific career outcomes, college admissions, or employment.</p>
                </div>
                <p>To the fullest extent permitted by law, CareerPilot shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Service. Our total liability shall not exceed the amount you paid to us in the 12 months preceding the claim.</p>
                <p>This limitation applies regardless of the legal theory on which the claim is based.</p>
              </div>
            </section>

            {/* 12. Contact */}
            <section id="contact-terms" className="scroll-mt-28 lg:scroll-mt-32 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-2xl p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Mail className="w-6 h-6 text-gray-700 dark:text-gray-300" /> 12. Contact & Governing Law
              </h2>
              <div className="text-sm space-y-4">
                <p>These Terms shall be governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts of Punjab, India.</p>
                <p>For questions about these Terms, contact us:</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <a href={`mailto:${SITE_CONFIG.emails.primary}`} className="text-primary-600 dark:text-primary-400 hover:underline">{SITE_CONFIG.emails.primary}</a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Globe className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <span className="text-gray-700 dark:text-gray-300">{SITE_CONFIG.fullEntityString}</span>
                  </div>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-600 pt-4 mt-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    By using CareerPilot, you acknowledge that you have read, understood, and agree to these Terms of Service.
                    Also review our <a href="/privacy-policy" className="text-primary-600 dark:text-primary-400 hover:underline">Privacy Policy</a>.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsOfServicePage;
