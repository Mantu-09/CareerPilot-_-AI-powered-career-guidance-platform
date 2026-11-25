import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { getSEOMetadata, useSEO } from '../seo';
import TrustAuthorBox from '../components/TrustAuthorBox';

const LAST_UPDATED = '2026-11-25';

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
            official Indian statutory bulletins and verified public reports. Every guide enforces a
            strict separation between editorial facts, computational estimates, and unverified upcoming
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
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Visible Verification Timestamps</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Statutory hubs and fact-checked guides display a &ldquo;Last verified&rdquo; date, while strategy guides and policy charters display &ldquo;Last updated&rdquo;, synchronized with structured <code>dateModified</code> metadata.</td>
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
            How Does CareerPilot Use AI Safely Alongside Verified Pages?
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            Interactive tools such as the AI Career Guide (<code>/ai-chat</code>) and AI Advisor (<code>/colleges/advisor</code>)
            help students explore options conversationally, but they are never treated as authoritative
            regulatory sources. Static exam hubs, career guides, and methodology pages undergo direct
            spot-checks against official portals before publication dates are updated. If you spot an
            outdated figure, follow our <Link to="/corrections" className="text-primary-600 underline">Corrections Policy</Link>.
          </p>
        </section>

        <TrustAuthorBox currentPath="/editorial-policy" />
      </article>
    </div>
  );
};

export default EditorialPolicyPage;
