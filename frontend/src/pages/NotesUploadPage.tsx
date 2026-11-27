import React from 'react';
import { Link } from 'react-router-dom';
import { FileUp, ShieldCheck, CheckCircle2, LogIn, ArrowLeft, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SEOHead } from '../seo';
import { SITE_CONFIG } from '../config/siteConfig';

/**
 * Dedicated study-note contribution guidance & sign-in gate page (/notes/upload).
 * Prevents `/notes/upload` from matching `/notes/:slug` wildcard routes.
 */
const NotesUploadPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 py-14 px-4 sm:px-6 lg:px-8">
      <SEOHead
        title="Contribute Study Notes & Guidelines | CareerPilot"
        description="Learn how Indian students can contribute original handwritten notes and study summaries to CareerPilot with clear authorship and copyright compliance."
        canonicalUrl="https://careerpilot.software/notes/upload"
        robots="noindex, follow"
      />

      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <Link
            to="/notes"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Handwritten Notes Library
          </Link>
        </div>

        <header className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xs font-semibold">
            <FileUp className="w-4 h-4" />
            Student Contributor Portal
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Contribute Original Study Notes
          </h1>
          <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed">
            CareerPilot accepts self-authored handwritten notes, formula sheets, and concept summaries created by students and educators for CBSE, JEE, NEET, GATE, and UPSC preparation. Submitted notes enter our editorial workflow as drafts and may be reviewed by administrators for source attribution and originality before publication.
          </p>
        </header>

        <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-600" />
            Required Attribution &amp; Copyright Rules
          </h2>
          <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
              <span><strong>Original Authorship Only:</strong> Upload only handwritten notebooks, revision maps, or original worked summaries you authored yourself.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
              <span><strong>No Commercial Textbooks or Coaching Material:</strong> Scanned commercial books, copyrighted coaching DPPs/sheets, and third-party test series PDFs are strictly prohibited.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
              <span><strong>Clear License &amp; Provenance:</strong> Contributors confirm ownership and review our <Link to="/copyright" className="text-teal-700 dark:text-teal-400 underline">Copyright &amp; DMCA Policy</Link> prior to submission.</span>
            </li>
          </ul>
        </section>

        <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm space-y-4">
          {isAuthenticated ? (
            <>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Submit Your Notes Package
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Signed in as <strong>{user?.email || 'student contributor'}</strong>. Direct browser PDF uploads are processed by our editorial queue after originality confirmation. Email your PDF alongside stream/subject details and your originality declaration to{' '}
                <a href={`mailto:${SITE_CONFIG.emails.primary}?subject=Study%20Notes%20Submission`} className="text-teal-700 dark:text-teal-400 font-semibold underline">
                  {SITE_CONFIG.emails.primary}
                </a>.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Sign In to Contribute Study Material
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Contributors must sign in with a CareerPilot account so each upload records author attribution, license terms, and contact details for corrections. Reading notes in-app does not require sign-in.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/login?redirectTo=%2Fnotes%2Fupload"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  Sign In to Contribute
                </Link>
                <Link
                  to="/notes"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-200 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  Browse Study Notes
                </Link>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default NotesUploadPage;
