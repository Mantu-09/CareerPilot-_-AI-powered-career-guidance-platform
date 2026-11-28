import React from 'react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../config/siteConfig';
import { Scale, AlertCircle, CheckCircle, Clock, Mail, FileText, Shield } from 'lucide-react';

const DMCAPage: React.FC = () => {
  const lastUpdated = SITE_CONFIG.policyLastUpdated;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <div className="bg-gradient-to-br from-slate-700 to-slate-900 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-6">
            <Scale className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Copyright &amp; DMCA Policy</h1>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">
            CareerPilot respects intellectual property rights. If you believe your copyright-protected
            work has been posted without authorisation, please use this page to submit a takedown request.
          </p>
          <p className="mt-4 text-sm text-slate-400">Last updated: {lastUpdated}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">

          <div className="p-8 space-y-8 text-gray-700 dark:text-gray-300">

            {/* Our commitment */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center">
                  <Shield className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Our Commitment to Copyright</h2>
              </div>
              <p className="text-sm leading-relaxed mb-3">
                CareerPilot hosts two categories of user-contributed content: <strong>previous year question papers</strong>
                {' '}and <strong>handwritten study notes</strong>. We take intellectual property rights seriously and
                respond to valid copyright infringement notices in accordance with the Indian Information Technology Act
                2000 (IT Act), the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules
                2021, and the principles of the United States Digital Millennium Copyright Act (DMCA).
              </p>
              <p className="text-sm leading-relaxed">
                We do not claim copyright ownership over examination papers issued by bodies such as NTA, UPSC, IIMs,
                ICAI, state boards, or any other examination authority. Such papers are shared strictly for educational
                practice. If your organisation holds copyright over content appearing on our platform and wishes it
                removed, please follow the process below.
              </p>
            </section>

            {/* How to file */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">How to File a Copyright Takedown Request</h2>
              </div>
              <p className="text-sm leading-relaxed mb-4">
                To submit a valid DMCA / IT Act takedown notice, send an email to our designated copyright agent
                (see below) with the following information:
              </p>
              <div className="space-y-3">
                {[
                  {
                    num: '1',
                    title: 'Identification of the copyrighted work',
                    body: 'Describe the copyrighted work you claim has been infringed, or if multiple works are covered, a representative list.',
                  },
                  {
                    num: '2',
                    title: 'Identification of the infringing material',
                    body: 'Provide the exact URL(s) on careerpilot.software where the allegedly infringing content appears.',
                  },
                  {
                    num: '3',
                    title: 'Your contact information',
                    body: 'Your full name, mailing address, telephone number, and email address.',
                  },
                  {
                    num: '4',
                    title: 'Statement of good faith',
                    body: 'A statement that you have a good faith belief that the use of the material is not authorised by the copyright holder, its agent, or law.',
                  },
                  {
                    num: '5',
                    title: 'Statement of accuracy',
                    body: 'A statement, made under penalty of perjury, that the information in the notice is accurate and that you are the copyright holder or authorised to act on behalf of the copyright holder.',
                  },
                  {
                    num: '6',
                    title: 'Signature',
                    body: 'A physical or electronic signature of the copyright holder or person authorised to act on their behalf.',
                  },
                ].map(step => (
                  <div key={step.num} className="flex gap-4 bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
                    <div className="w-7 h-7 bg-slate-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {step.num}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">{step.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{step.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Response time */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/40 rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Our Response Process</h2>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Acknowledgement', desc: 'We aim to acknowledge general support requests within 3 business days.' },
                  { label: 'Review', desc: 'We review each notice to determine if it contains sufficient information and a valid claim.' },
                  { label: 'Action', desc: 'If the notice is valid and complete under applicable law, we remove or disable access to the disputed content upon verification.' },
                  { label: 'Counter-notice', desc: 'The uploader of the removed content may submit a counter-notice if they believe the removal was erroneous.' },
                  { label: 'Restoration', desc: 'If a valid counter-notice is received under applicable statutory procedure, we review it in accordance with Indian copyright law before considering restoration.' },
                ].map((step, i) => (
                  <div key={i} className="flex gap-3">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-white text-sm">{step.label}: </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{step.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Repeat infringer */}
            <section>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/40 rounded-xl flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Repeat Infringer Policy</h2>
              </div>
              <p className="text-sm leading-relaxed">
                CareerPilot maintains a repeat infringer policy. User accounts associated with multiple valid copyright
                infringement notices will have their accounts suspended or permanently terminated at our sole discretion.
                We reserve the right to remove any content that we reasonably believe infringes third-party intellectual
                property rights, without prior notice.
              </p>
            </section>

            {/* Misuse warning */}
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-5">
              <div className="flex gap-3 items-start">
                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-800 dark:text-yellow-200 leading-relaxed">
                  <strong>Misuse of the DMCA Process:</strong> Filing false or misleading copyright notices is a
                  serious matter. Under the DMCA (17 U.S.C. § 512(f)) and equivalent provisions of Indian law,
                  any person who knowingly materially misrepresents that material is infringing may be subject
                  to civil liability, including costs and legal fees.
                </p>
              </div>
            </div>

            {/* Contact */}
            <section className="bg-gradient-to-br from-slate-50 to-gray-100 dark:from-slate-800 dark:to-gray-800 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Mail className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                Designated Copyright Agent
              </h2>
              <p className="text-sm mb-4">Send all copyright notices to our designated agent:</p>
              <div className="space-y-2 text-sm">
                                {/* Designated agent */}
                <p className="text-gray-700 dark:text-gray-300 text-sm font-medium">{SITE_CONFIG.copyrightAgent.name}</p>
                <p className="text-gray-700 dark:text-gray-300 text-sm">{SITE_CONFIG.copyrightAgent.title}, {SITE_CONFIG.entityName}</p>
                <p className="text-gray-700 dark:text-gray-300 text-sm">{SITE_CONFIG.fullEntityString}</p>
                <a href={`mailto:${SITE_CONFIG.copyrightAgent.email}`} className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-medium">
                  <Mail className="w-4 h-4" />
                  {SITE_CONFIG.copyrightAgent.email}
                </a>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Subject line: <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">DMCA Takedown Notice — [description of work]</code>
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  To flag a disputed study note, paper request, or review for manual editorial review via email, include the item path or ID shown on the page.
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-300 mt-2">
                  For statutory grievances under India&apos;s IT (Intermediary Guidelines) Rules 2021, see our{' '}
                  <Link to="/privacy-policy#grievance-officer" className="text-primary-600 dark:text-primary-400 underline">
                    Grievance Officer
                  </Link>{' '}
                  section on the Privacy Policy page.
                </p>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
};

export default DMCAPage;
