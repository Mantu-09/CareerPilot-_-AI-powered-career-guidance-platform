import { SITE_CONFIG } from '../config/siteConfig';
import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle, BookOpen, Scale, Phone, Mail } from 'lucide-react';

const DisclaimerPage: React.FC = () => {
  const lastUpdated = SITE_CONFIG.policyLastUpdated;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <div className="bg-gradient-to-br from-orange-500 to-red-600 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-2xl mb-6">
            <AlertCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Disclaimer</h1>
          <p className="text-orange-100 text-lg max-w-2xl mx-auto">
            Important information about the nature and limitations of the career guidance
            content and services available on CareerPilot.
          </p>
          <p className="mt-4 text-sm text-orange-200">Last updated: {lastUpdated}</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">

          {/* Important notice banner */}
          <div className="bg-orange-50 dark:bg-orange-900/30 border-b border-orange-200 dark:border-orange-800 p-6">
            <div className="flex gap-3 items-start">
              <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-orange-800 dark:text-orange-200 leading-relaxed">
                <strong>Please read this disclaimer carefully.</strong> By using CareerPilot, you acknowledge that you
                have read, understood, and agree to be bound by the limitations described below.
              </p>
            </div>
          </div>

          <div className="p-8 space-y-8 text-gray-700 dark:text-gray-300">

            {/* 1. Informational Only */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/40 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">1. For Informational Purposes Only</h2>
              </div>
              <p className="text-sm leading-relaxed mb-3">
                CareerPilot is an educational technology platform designed to assist Indian students in exploring career
                options, comparing colleges and courses, and accessing study resources. All content on this platform —
                including AI-generated career guidance, roadmaps, assessments, counselor profiles, college information,
                exam details, handwritten notes, and previous year papers — is provided <strong>for general informational
                and educational purposes only</strong>.
              </p>
              <p className="text-sm leading-relaxed">
                Nothing on CareerPilot constitutes professional career counseling, academic advising, legal advice,
                financial advice, or psychological counseling. The information should not be used as a substitute for
                consultation with qualified professionals.
              </p>
            </section>

            {/* 2. No Guarantees */}
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/40 rounded-xl flex items-center justify-center">
                  <Scale className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">2. No Guarantees of Outcomes</h2>
              </div>
              <p className="text-sm leading-relaxed mb-4">
                CareerPilot makes <strong>no representations, warranties, or guarantees</strong> regarding:
              </p>
              <ul className="space-y-2 text-sm">
                {[
                  'Admission to any specific college, university, or educational programme',
                  'Selection, shortlisting, or placement in any job, internship, or employment opportunity',
                  'Specific salary, compensation, or career earnings as a result of following any guidance',
                  'Success in any competitive exam, including JEE, NEET, CAT, UPSC, GATE, or any other examination',
                  'Academic performance, marks, or grades in board examinations or university assessments',
                  'Approval of scholarship applications, financial aid, or any form of educational funding',
                  'Outcomes from sessions with counselors, teachers, or mentors listed on the platform',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 3. AI-Generated Guidance */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">3. AI-Generated Content Limitations</h2>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-5">
                <p className="text-sm leading-relaxed text-blue-800 dark:text-blue-200">
                  CareerPilot uses Artificial Intelligence — including Google Gemini and other language models — to
                  generate career roadmaps, study plans, and personalized guidance. AI systems can produce inaccurate,
                  incomplete, or outdated information. AI-generated content should always be independently verified
                  before making important life decisions. Do not rely solely on AI advice for choosing a career stream,
                  selecting a college, or preparing for examinations.
                </p>
              </div>
            </section>

            {/* 4. Third-Party Content */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">4. Third-Party Content and External Links</h2>
              <p className="text-sm leading-relaxed mb-3">
                CareerPilot provides information about and links to third-party colleges, universities, coaching
                institutes, job portals, accommodation providers, and other services. We do not control, endorse, or
                take responsibility for the accuracy, quality, or policies of third-party websites or services.
              </p>
              <p className="text-sm leading-relaxed">
                College fee structures, placement records, cut-off ranks, and other institutional data shown on the
                platform are compiled from publicly available sources and may not reflect current or accurate figures.
                Always verify such information directly with the institution concerned before making decisions.
              </p>
            </section>

            {/* 5. Previous Year Papers */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">5. Previous Year Question Papers and Notes</h2>
              <p className="text-sm leading-relaxed mb-3">
                Previous year question papers available on CareerPilot are shared for educational practice purposes
                and are intended to help students familiarise themselves with exam patterns and question styles.
                Handwritten notes uploaded by contributors are their own original work. CareerPilot does not claim
                any copyright over papers issued by examination bodies such as NTA, UPSC, IIMs, ICAI, or state boards.
              </p>
              <p className="text-sm leading-relaxed">
                If you believe any content on CareerPilot infringes your copyright, please refer to our{' '}
                <Link to="/copyright" className="text-orange-600 dark:text-orange-400 hover:underline">Copyright & DMCA Policy</Link>{' '}
                to submit a takedown request.
              </p>
            </section>

            {/* 6. Platform Reviews */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">6. User-Submitted Reviews and Ratings</h2>
              <p className="text-sm leading-relaxed">
                Reviews and ratings of colleges, teachers, counselors, and coaching institutes on CareerPilot are
                submitted by users of the platform. CareerPilot does not independently verify the accuracy of
                user-submitted reviews. Such reviews represent the personal opinions of their authors and do not
                constitute an endorsement or recommendation by CareerPilot. CareerPilot reserves the right to
                remove reviews that are abusive, defamatory, or in violation of our{' '}
                <Link to="/terms" className="text-orange-600 dark:text-orange-400 hover:underline">Terms of Service</Link>.
              </p>
            </section>

            {/* 7. Accuracy and Currency */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">7. Accuracy and Currency of Information</h2>
              <p className="text-sm leading-relaxed">
                Exam dates, application deadlines, eligibility criteria, syllabus details, and fee structures change
                frequently. While CareerPilot makes reasonable efforts to keep information current, we cannot
                guarantee that all information is up to date at the time of access. Always check official sources
                — NTA, UPSC, respective university, or exam board websites — before taking any action based on
                information found on CareerPilot.
              </p>
            </section>

            {/* 8. Limitation of Liability */}
            <section>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-5">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">8. Limitation of Liability</h2>
                <p className="text-sm leading-relaxed mb-3">
                  To the maximum extent permitted by applicable law, CareerPilot and its creators, developers, and
                  contributors shall not be liable for any direct, indirect, incidental, special, consequential, or
                  punitive damages arising out of your use of or reliance on the platform, including but not limited to:
                </p>
                <ul className="space-y-1 text-sm">
                  {[
                    'Decisions made based on AI-generated career guidance or roadmaps',
                    'Outcomes from bookings or sessions with counselors or teachers listed on the platform',
                    'Errors, omissions, or inaccuracies in college, exam, or course information',
                    'Loss of time, opportunity, or financial loss related to career or educational decisions',
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 9. Contact */}
            <section className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Mail className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                Questions About This Disclaimer
              </h2>
              <p className="text-sm mb-4">
                If you have questions about the scope or application of this disclaimer, please contact us:
              </p>
              <div className="space-y-2 text-sm">
                <a href={`mailto:${SITE_CONFIG.emails.primary}`} className="flex items-center gap-2 text-orange-600 dark:text-orange-400 hover:underline">
                  <Mail className="w-4 h-4" /> {SITE_CONFIG.emails.primary}
                </a>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Phone className="w-4 h-4" />
                  <span>{SITE_CONFIG.phone}</span>
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerPage;
