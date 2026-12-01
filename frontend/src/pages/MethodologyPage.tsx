import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { getSEOMetadata, useSEO } from '../seo';
import TrustAuthorBox from '../components/TrustAuthorBox';

const LAST_UPDATED = '2026-11-25';

const MethodologyPage: React.FC = () => {
  const seo = getSEOMetadata('/methodology');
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
          <span className="text-gray-900 dark:text-white font-medium">Methodology</span>
        </nav>

        <header className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-2">
            Verification &amp; Data Architecture &bull; Last updated: {LAST_UPDATED}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4 leading-tight">
            Methodology: How CareerPilot Sources and Verifies Educational Data
          </h1>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
            CareerPilot verifies entrance exam rules, counselling workflows, and college records strictly
            against statutory portals such as NTA, IIT JAB, NMC, UPSC, JoSAA, MCC, AISHE, and NIRF.
            Where live database cutoff tables are unavailable or future exam schedules remain unannounced,
            figures are explicitly withheld rather than estimated.
          </p>
        </header>

        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            What Official Sources Ground CareerPilot&apos;s Pages?
          </h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-gray-750 text-xs uppercase text-gray-600 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Domain</th>
                  <th className="px-4 py-3 font-semibold">Primary Statutory Source</th>
                  <th className="px-4 py-3 font-semibold">Safeguard Applied</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">National &amp; State Exams</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">NTA (jeemain.nta.nic.in, neet.nta.nic.in, cuet.nta.nic.in), jeeadv.ac.in, gate.iitr.ac.in, iimcat.ac.in, upsc.gov.in, consortiumofnlus.ac.in, wbjeeb.nic.in</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Unverified upcoming dates omitted; direct portal links checked</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Institution Directory</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">AISHE (aishe.gov.in) &amp; NIRF (nirfindia.org)</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">College profiles stay noindex until directory identity &amp; statutory checks complete</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">Rank &amp; Cutoff Estimators</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Published JoSAA/CSAB and MCC allocation norms</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Percentile-to-rank formula shown explicitly; Predictor stays noindex until verified DB cutoffs load</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            How Does CareerPilot Structure Source Precedence?
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            Every factual statement on CareerPilot follows a three-tier evidence hierarchy so students and parents can separate regulatory rules from advisory commentary:
          </p>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            <li><strong>Primary Statutory Bulletins &amp; Registries:</strong> Conducting-body PDFs and official announcements (NTA Public Notices, IIT JAB JEE Advanced notices, GATE organizing institute pattern tables, UPSC annual calendars, Consortium of NLUs releases, AISHE registries, and NIRF rankings) carry top precedence and are stamped with source links and dates read.</li>
            <li><strong>Institutional Admissions Brochures:</strong> University-specific criteria (such as DU UG-CSAS Class XII subject mapping rules or BITS Pilani degree eligibility tables) are isolated cleanly per institution and never merged across differing counselling bodies.</li>
            <li><strong>Advisory Rules &amp; External Benchmarks:</strong> Practical mentorship rules of thumb and industry compensation ranges name their provenance explicitly and are never framed as official cutoffs or hiring guarantees.</li>
          </ol>
        </section>

        <section className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            How Does CareerPilot Handle Incomplete or Unverified Data?
          </h2>
          <ul className="list-disc list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            <li><strong>Fail-Closed College Predictor Banner:</strong> When cutoff datasets are empty or offline, <Link to="/colleges/predictor" className="text-primary-600 underline">College Predictor</Link> displays a visible &ldquo;Cutoff Dataset Currently Unavailable&rdquo; notice and keeps search engines out via <code>noindex, follow</code>.</li>
            <li><strong>Separated Eligibility Rulebooks:</strong> In <Link to="/tools/stream-selector" className="text-primary-600 underline">Stream Selector</Link>, JoSAA IIT criteria, JoSAA NIT+ criteria, BITSAT track rules, NEET (UG) subject codes, and Delhi University commerce/economics mappings are maintained as distinct rules rather than averaged together.</li>
            <li><strong>Indicative Range Disclaimers:</strong> Career salary benchmarks and percentile-to-rank estimates always name their source dataset (for example, 7th Central Pay Commission, NASSCOM reports, or ICAI annual disclosures) and explain estimation assumptions at <Link to="/colleges/predictor/methodology" className="text-primary-600 underline">/colleges/predictor/methodology</Link> and <Link to="/tools/rank-predictor" className="text-primary-600 underline">/tools/rank-predictor</Link>.</li>
            <li><strong>Employer Attribution on Jobs &amp; Exam Links on Papers:</strong> External job summaries written in first-person employer voice show brief excerpts attributing the official source link, and paper cards without hosted archives link out directly to conducting bodies.</li>
            <li><strong>Institutional Neutrality:</strong> Colleges cannot purchase ranking placement or override statutory attributes. Read full governance details at <Link to="/colleges/transparency" className="text-primary-600 underline">Public Transparency &amp; Methods</Link>.</li>
          </ul>
        </section>

        <TrustAuthorBox currentPath="/methodology" />
      </article>
    </div>
  );
};

export default MethodologyPage;
