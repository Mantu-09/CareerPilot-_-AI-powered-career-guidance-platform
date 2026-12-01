import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { getSEOMetadata, useSEO } from '../seo';
import { SITE_CONFIG } from '../config/siteConfig';
import TrustAuthorBox from '../components/TrustAuthorBox';

const LAST_UPDATED = '2026-11-27';

const CorrectionsPage: React.FC = () => {
  const seo = getSEOMetadata('/corrections');
  useSEO(seo);
  const [searchParams] = useSearchParams();
  const reportType = searchParams.get('type');
  const reportSource = searchParams.get('source');
  const reportId = searchParams.get('id');
  const hasUgcReport = Boolean(reportType || reportSource || reportId);
  const mailtoSubject = encodeURIComponent(
    `CareerPilot Report${reportSource ? ` [${reportSource}]` : ''}${reportId ? ` #${reportId}` : ''}`
  );
  const mailtoBody = encodeURIComponent(
    `Report Type: ${reportType || 'correction'}\nSource Section: ${reportSource || 'N/A'}\nItem ID: ${reportId || 'N/A'}\n\nDetails of the inaccuracy, broken link, spam, or policy concern:\n`
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100 pt-24 pb-16">
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <link rel="canonical" href={seo.canonicalUrl} />
        {seo.schema && Array.isArray(seo.schema) && seo.schema.map((s: any, idx: number) => (
          <script key={idx} type="application/ld+json">{JSON.stringify(s)}</script>
        ))}
      </Helmet>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500 dark:text-gray-400">
          <Link to="/" className="hover:text-primary-600">Home</Link>
          <span className="mx-2">&rsaquo;</span>
          <span className="text-gray-900 dark:text-white font-medium">Corrections Policy</span>
        </nav>

        <header className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-2">
            Public Accountability &bull; Last updated: {LAST_UPDATED}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4 leading-tight">
            Corrections Policy &amp; How to Report Errors
          </h1>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
            When official conducting bodies revise marking schemes, eligibility rules, or counselling
            quotas, CareerPilot updates affected hubs and notes factual corrections transparently.
            Students, educators, and institutional representatives can report discrepancies directly by
            email or through our Contact form for review against primary regulatory documents.
          </p>
        </header>

        {hasUgcReport && (
          <section className="bg-amber-50 dark:bg-amber-950/30 rounded-3xl p-6 sm:p-8 shadow-sm border border-amber-200 dark:border-amber-800 space-y-3">
            <h2 className="text-lg font-bold text-amber-900 dark:text-amber-200">
              Submit Content or Accuracy Report
            </h2>
            <p className="text-sm text-amber-800 dark:text-amber-300 leading-relaxed">
              Pre-filled report context &mdash; Source: <code>{reportSource || 'general'}</code>
              {reportId ? (
                <>
                  {' '}| Reference ID: <code>{reportId}</code>
                </>
              ) : null}
              . Email our editorial desk with supporting details so we can review, correct, or remove
              the flagged entry.
            </p>
            <a
              href={`mailto:${SITE_CONFIG.emails.primary}?subject=${mailtoSubject}&body=${mailtoBody}`}
              className="inline-flex items-center px-4 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition-colors"
            >
              Send Pre-Filled Report Email
            </a>
          </section>
        )}

        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            How Can You Report an Inaccurate Claim or Link?
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-gray-750 text-xs uppercase text-gray-600 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Report Category</th>
                  <th className="px-4 py-3 font-semibold">Where to Send</th>
                  <th className="px-4 py-3 font-semibold">What to Include</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Exam Pattern / Career Guide Error</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                    <a href={`mailto:${SITE_CONFIG.emails.primary}?subject=CareerPilot%20Correction`} className="text-primary-600 underline">{SITE_CONFIG.emails.primary}</a> or <Link to="/contact" className="text-primary-600 underline">/contact</Link>
                  </td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Affected CareerPilot page URL + official bulletin/government link</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">College Record / Institutional Update</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                    <Link to="/colleges/verify" className="text-primary-600 underline">/colleges/verify</Link> or <a href={`mailto:${SITE_CONFIG.emails.support}`} className="text-primary-600 underline">{SITE_CONFIG.emails.support}</a>
                  </td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">AISHE/NIRF code + official institutional notice URL</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Broken External Link / Bug</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                    <a href="https://github.com/Mantu-09" target="_blank" rel="noopener noreferrer" className="text-primary-600 underline">GitHub (@Mantu-09)</a> or <Link to="/contact" className="text-primary-600 underline">/contact</Link>
                  </td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Page path and observed HTTP error or broken destination</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            What Content Scope Is Covered by Corrections vs. Moderation?
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            CareerPilot handles editorial amendments and community-submission complaints through distinct verification rules depending on the source of the record:
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            <li><strong>Entrance Exam Schedules &amp; Prerequisite Rules:</strong> Dates, application windows, marking distributions, and eligibility conditions (for example on JEE Main, JEE Advanced, NEET UG, GATE, CAT, UPSC CSE, CUET UG, CLAT, BITSAT, WBJEE, and <Link to="/tools/stream-selector" className="text-primary-600 underline">/tools/stream-selector</Link>) are checked exclusively against published conducting-body bulletins and official circulars.</li>
            <li><strong>Institutional Directory Attributes:</strong> College identifiers, NIRF cycles, location fields, and verification requests follow statutory AISHE/NIRF registries and institutional submissions at <Link to="/colleges/verify" className="text-primary-600 underline">/colleges/verify</Link>.</li>
            <li><strong>Community &amp; External Listings:</strong> User-reported issues covering question papers, study notes, job links, reviews, or accommodation listings (handled alongside our <Link to="/editorial-policy" className="text-primary-600 underline">Editorial &amp; UGC Moderation Policy</Link>) trigger source checks, placeholder removal, or de-listing when broken or unverified.</li>
          </ul>
        </section>

        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            What Happens After a Correction Request Is Received?
          </h2>
          <ol className="list-decimal list-inside space-y-2.5 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            <li>We triage each report using the submitted CareerPilot URL, affected claim or record ID, and the primary conducting-body bulletin or regulatory link. We aim to acknowledge general support requests within 3 business days.</li>
            <li>If an upcoming exam cycle bulletin, cutoff dataset, or institutional fact has not been published officially yet, we remove unverified figures and mark the schedule as not yet announced rather than carrying forward estimates.</li>
            <li>Confirmed fixes update the live source data, visible &ldquo;Last verified&rdquo; / &ldquo;Last updated&rdquo; timestamp, and structured schema <code>dateModified</code> field together so students can trace when the page changed.</li>
            <li>Substantive institutional reconciliations are recorded in <Link to="/colleges/transparency" className="text-primary-600 underline">Public Transparency Logs</Link> and build updates appear in <Link to="/changelog" className="text-primary-600 underline">/changelog</Link>.</li>
            <li>For formal statutory complaints under India&apos;s IT (Intermediary Guidelines) Rules 2021, refer to our <Link to="/privacy-policy#grievance-officer" className="text-primary-600 underline">Grievance Officer</Link> details on the Privacy Policy page.</li>
          </ol>
        </section>

        <TrustAuthorBox currentPath="/corrections" />
      </article>
    </div>
  );
};

export default CorrectionsPage;
