import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, Mail, ArrowRight, FileCheck2 } from 'lucide-react';
import { SITE_CONFIG } from '../../config/siteConfig';

export type DirectoryProgrammeKind = 'teachers' | 'counselors' | 'coaching';

interface DirectoryProgrammeConfig {
  badge: string;
  title: string;
  subtitle: string;
  whatItIs: string;
  whoCanApply: string[];
  reviewSteps: string[];
  applyEmailSubject: string;
  applyButtonLabel: string;
  accentClass: string;
  secondaryLinks: Array<{ label: string; to: string }>;
}

const PROGRAMME_CONFIGS: Record<DirectoryProgrammeKind, DirectoryProgrammeConfig> = {
  teachers: {
    badge: 'Educator Partner Programme',
    title: 'Subject Teachers & Academic Mentors Programme',
    subtitle:
      'Learn how independent teachers and subject specialists join CareerPilot’s Educator Directory, what credentials are reviewed, and how to submit an onboarding request.',
    whatItIs:
      'CareerPilot’s Educator Directory connects Class 10–12 board students and entrance-exam aspirants (JEE, NEET, CUET, GATE, UPSC, Commerce) with vetted independent teachers for concept clarity and structured academic mentoring. Profiles are never pay-to-rank or sold as paid lead lists.',
    whoCanApply: [
      'Qualified school, college, or competitive-exam teachers with verifiable degree credentials',
      'Independent subject specialists offering online classes, in-person sessions, or hybrid batches',
      'Educators with transparent hourly or monthly fee disclosures and accurate subject/board tags',
    ],
    reviewSteps: [
      'Identity and academic qualification verification submitted during application review',
      'Validation of teaching subjects, target examinations, location, and stated fee ranges',
      'Moderation review against student safety, accuracy, and anti-spam standards before activation',
    ],
    applyEmailSubject: 'Teacher Directory Application — CareerPilot',
    applyButtonLabel: 'Apply as a Teacher',
    accentClass: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    secondaryLinks: [
      { label: 'Browse Exam Portals', to: '/exam-calendar' },
      { label: 'Explore Study Guides', to: '/guides' },
    ],
  },
  counselors: {
    badge: 'Career Counselor Connect Programme',
    title: 'Independent Career Counselors Programme',
    subtitle:
      'Understand CareerPilot’s Career Counselor Network: who can apply, how guidance standards are reviewed before publication, and how to submit your credentials.',
    whatItIs:
      'Career Counselor Connect pairs students and families with independent academic and career counselors for Class 10/12 stream planning, undergraduate course evaluation, and postgraduate entrance pathways. Every listed profile must rely on transparent statutory admission data rather than paid college commissions.',
    whoCanApply: [
      'Practicing career counselors, academic advisors, and higher-education mentors in India',
      'Specialists holding relevant psychology, education, or domain advisory qualifications',
      'Advisors committed to neutral, commission-free guidance without selling student leads to colleges',
    ],
    reviewSteps: [
      'Credential, practice affiliation, and specialization review before directory onboarding',
      'Disclosure check on session format, languages, and student fee transparency',
      'Ongoing student-report and corrections monitoring through CareerPilot’s editorial standards',
    ],
    applyEmailSubject: 'Career Counselor Listing Application — CareerPilot',
    applyButtonLabel: 'Apply as a Counselor',
    accentClass: 'bg-teal-600 hover:bg-teal-700 text-white',
    secondaryLinks: [
      { label: 'Explore Career Roadmaps', to: '/career-roadmaps' },
      { label: 'Stream Selector Tool', to: '/tools/stream-selector' },
    ],
  },
  coaching: {
    badge: 'Coaching Partner Network',
    title: 'Coaching Institutes Directory & Review Standards',
    subtitle:
      'No verified coaching listings matched this view right now. Here is how institutes join CareerPilot’s Coaching Directory, how factual claims are audited, and how to submit a listing.',
    whatItIs:
      'CareerPilot lists exam-preparation institutes for JEE, NEET, UPSC, CAT, GATE, CLAT, and Foundation courses with structured course modes, fee bands, and center locations so students can compare options objectively without fabricated promotional claims.',
    whoCanApply: [
      'Registered classroom, online, or hybrid coaching centers preparing students for recognized exams',
      'Institutes willing to publish accurate batch modes, center addresses, and fee ranges',
      'Centers that avoid unverifiable rank guarantees or misleading placement statistics',
    ],
    reviewSteps: [
      'Verification of institute registration, primary exam categories, and center contact details',
      'Review of advertised batch fees, course duration descriptions, and selection claims',
      'Publication only after moderation clearance, subject to corrections and user reporting',
    ],
    applyEmailSubject: 'Coaching Institute Listing Request — CareerPilot',
    applyButtonLabel: 'Submit Institute Application',
    accentClass: 'bg-purple-600 hover:bg-purple-700 text-white',
    secondaryLinks: [
      { label: 'Browse Entrance Exam Hubs', to: '/exam-calendar' },
      { label: 'Previous Year Papers', to: '/papers' },
    ],
  },
};

interface DirectoryProgrammeNoticeProps {
  kind: DirectoryProgrammeKind;
  headingLevel?: 'h1' | 'h2';
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
}

export const DirectoryProgrammeNotice: React.FC<DirectoryProgrammeNoticeProps> = ({
  kind,
  headingLevel = 'h1',
  hasActiveFilters = false,
  onClearFilters,
}) => {
  const cfg = PROGRAMME_CONFIGS[kind];
  const mailtoHref = `mailto:${SITE_CONFIG.emails.primary}?subject=${encodeURIComponent(cfg.applyEmailSubject)}`;
  const HeadingTag = headingLevel;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-gray-700 text-slate-700 dark:text-gray-200 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>{cfg.badge}</span>
        </div>

        <div className="space-y-2">
          <HeadingTag className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white leading-tight">
            {cfg.title}
          </HeadingTag>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
            {cfg.subtitle}
          </p>
        </div>

        {hasActiveFilters && onClearFilters && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
            <span className="text-sm text-amber-900 dark:text-amber-200">
              No active records matched your selected filters. Resetting filters shows all available entries.
            </span>
            <button
              type="button"
              onClick={onClearFilters}
              className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}

        <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-gray-900/50 border border-slate-200 dark:border-gray-700 space-y-2">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            About This Programme
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            {cfg.whatItIs}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-3">
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Who Can Apply
            </h2>
            <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
              {cfg.whoCanApply.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-3">
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-blue-600" />
              How Listings Are Reviewed
            </h2>
            <ol className="space-y-2 text-sm text-gray-700 dark:text-gray-300 list-decimal list-inside">
              {cfg.reviewSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        <div className="rounded-xl bg-indigo-50/70 dark:bg-gray-900 border border-indigo-100 dark:border-gray-700 p-5 space-y-3">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Apply or Contact the CareerPilot Directory Team
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            Send your profile details, relevant qualifications, and target cities/subjects directly to{' '}
            <a href={mailtoHref} className="font-semibold text-indigo-600 dark:text-indigo-400 underline">
              {SITE_CONFIG.emails.primary}
            </a>{' '}
            or submit through our contact page. We aim to acknowledge listing requests within 3 business days.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={mailtoHref}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${cfg.accentClass}`}
            >
              <Mail className="w-4 h-4" />
              {cfg.applyButtonLabel}
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Contact Form
              <ArrowRight className="w-4 h-4" />
            </Link>
            {cfg.secondaryLinks.map((lnk) => (
              <Link
                key={lnk.to}
                to={lnk.to}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                {lnk.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
