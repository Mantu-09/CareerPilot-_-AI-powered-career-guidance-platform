import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { getSEOMetadata, useSEO } from '../seo';
import TrustAuthorBox from '../components/TrustAuthorBox';

const LAST_UPDATED = '2026-11-27';

const EditorialPolicyPage: React.FC = () => {
  const seo = getSEOMetadata('/editorial-policy');
  useSEO(seo);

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
          <span className="text-gray-900 dark:text-white font-medium">Editorial Policy</span>
        </nav>

        <header className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-2">
            Editorial Governance &bull; Last updated: {LAST_UPDATED}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4 leading-tight">
            Editorial Policy &amp; Fact-Verification Standards
          </h1>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
            CareerPilot publishes exam guides, career roadmaps, and admissions guidance authored from
            official Indian statutory bulletins and published public reports. Every guide enforces a
            strict separation between editorial facts, computational estimates, and unconfirmed upcoming
            schedules, with zero sponsored college endorsements or paywalled rankings.
          </p>
        </header>

        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            What Rules Govern Every Published Guide and Hub?
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-gray-750 text-xs uppercase text-gray-600 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Editorial Standard</th>
                  <th className="px-4 py-3 font-semibold">Implementation Requirement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Primary Source Citation</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Official conducting bodies (NTA, IITs, UPSC, NMC, ICAI, BCI, Consortium of NLUs) take precedence over coaching blogs.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">No Invented Dates</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Future exam windows not confirmed in an active bulletin are omitted with a link to the official conducting portal.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Visible Review Timestamps</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">All exam hubs, career guides, and policy charters display a &ldquo;Last updated&rdquo; date alongside primary source citations, synchronized with structured <code>dateModified</code> metadata.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Zero Sponsored Bias</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Editorial content and college orderings are independent of advertising revenue. See our <Link to="/colleges/transparency" className="text-primary-600 underline">Neutrality Charter</Link>.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            How Does CareerPilot Use AI Safely Alongside Reference Guides?
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            Interactive tools such as the AI Career Guide (<code>/ai-chat</code>) and AI Advisor (<code>/colleges/advisor</code>)
            help students explore options conversationally, but they are never treated as authoritative
            regulatory sources. Static exam hubs, career guides, and methodology pages undergo direct
            spot-checks against official portals before publication dates are updated. If you spot an
            outdated figure, follow our <Link to="/corrections" className="text-primary-600 underline">Corrections Policy</Link>.
          </p>
        </section>

        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            User-Generated Content, Moderation &amp; Takedown Policy
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            Community features on CareerPilot &mdash; including student feedback reviews (<code>/feedback</code>),
            tutor and counselor reviews, PG accommodation reviews, paper requests (<code>/paper-requests</code>),
            and contributor study notes (<code>/notes/upload</code>) &mdash; are governed by strict quality and safety rules:
          </p>
          <ul className="list-disc list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            <li><strong>Authentication &amp; Planned Screening:</strong> Community feedback and review endpoints require account authentication and server field checks on live APIs; expanded backend profanity/spam screening and rate limiters are staged in separate backend PR #14 and apply once deployed.</li>
            <li><strong>Originality &amp; Copyright Compliance:</strong> Contributors of notes or question papers must submit self-authored notes or public examination papers with clear source provenance. Commercial textbooks and pirated test series are barred.</li>
            <li><strong>Report &amp; Takedown Workflow:</strong> Public review, listing, note, and request cards link directly to our <Link to="/corrections" className="text-primary-600 underline">Corrections form</Link>, <Link to="/copyright" className="text-primary-600 underline">Copyright &amp; DMCA Policy</Link>, and grievance email (<code>mantu@careerpilot.software</code>) for manual review (dedicated backend moderation report API endpoints are pending deployment via PR #14, and response SLAs are subject to owner policy confirmation).</li>
          </ul>
        </section>

        <TrustAuthorBox currentPath="/editorial-policy" />
      </article>
    </div>
  );
};

export default EditorialPolicyPage;
