import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  Download,
  Mail,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Sparkles,
  FileText,
  Image as ImageIcon
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

export const PressPage: React.FC = () => {
  const [copiedText, setCopiedText] = React.useState<string | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2500);
  };

  const colors = [
    { name: 'Primary Indigo', hex: '#4F46E5', classBg: 'bg-[#4F46E5]', text: 'text-white' },
    { name: 'Deep Violet', hex: '#6366F1', classBg: 'bg-[#6366F1]', text: 'text-white' },
    { name: 'Sky Blue', hex: '#0EA5E9', classBg: 'bg-[#0EA5E9]', text: 'text-white' },
    { name: 'Emerald Green', hex: '#10B981', classBg: 'bg-[#10B981]', text: 'text-white' },
    { name: 'Slate Dark', hex: '#0F172A', classBg: 'bg-[#0F172A]', text: 'text-white' },
    { name: 'Off White', hex: '#F8FAFC', classBg: 'bg-[#F8FAFC]', text: 'text-gray-900 border border-gray-200' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-16">
      <Helmet>
        <title>Press Kit & Brand Assets | CareerPilot</title>
        <meta
          name="description"
          content="Official media kit, brand guidelines, downloadable high-resolution logos, and founder boilerplate for CareerPilot — India's student-first career guidance platform."
        />
        <link rel="canonical" href="https://careerpilot.software/press" />
      </Helmet>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
            <ImageIcon className="w-4 h-4" />
            Media & Communications
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4">
            Press Kit & Official Brand Assets
          </h1>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl mx-auto">
            Everything you need to write about CareerPilot: official brand overview, founder boilerplate, high-resolution logos, and color guidelines.
          </p>
        </header>

        {/* Quick Facts Section */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-sm mb-10">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-600" />
            Quick Facts & Platform Summary
          </h2>

          <div className="grid sm:grid-cols-2 gap-6 text-sm">
            <div>
              <span className="text-gray-500 dark:text-gray-400 block text-xs font-semibold uppercase tracking-wider mb-1">
                Official Brand Name
              </span>
              <p className="font-bold text-gray-900 dark:text-white">
                CareerPilot (One word, CamelCase)
              </p>
            </div>

            <div>
              <span className="text-gray-500 dark:text-gray-400 block text-xs font-semibold uppercase tracking-wider mb-1">
                Founding Year & Origin
              </span>
              <p className="font-bold text-gray-900 dark:text-white">
                Founded 2025 · Phagwara, Punjab, India
              </p>
            </div>

            <div>
              <span className="text-gray-500 dark:text-gray-400 block text-xs font-semibold uppercase tracking-wider mb-1">
                Founder & Lead Architect
              </span>
              <p className="font-bold text-gray-900 dark:text-white">
                {SITE_CONFIG.legalOwner} (B.Tech CSE, Lovely Professional University)
              </p>
            </div>

            <div>
              <span className="text-gray-500 dark:text-gray-400 block text-xs font-semibold uppercase tracking-wider mb-1">
                Business & Operating Model
              </span>
              <p className="font-bold text-gray-900 dark:text-white">
                Independent Platform · 100% Free Open Access (No Paywalls)
              </p>
            </div>
          </div>
        </section>

        {/* Brand Boilerplate Section */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-sm mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Official Boilerplate
            </h2>
            <button
              onClick={() => handleCopy(
                "CareerPilot (careerpilot.software) is an independent, student-first higher education and career guidance platform for Indian students from Class 10 to early career. Founded in 2025 by Mantu Kumar at Lovely Professional University in Punjab, CareerPilot offers open access to 10 national entrance exam hubs, 6 career roadmaps, 12 practical student guides, an AISHE-backed directory of over 71,000 Indian higher education institutions, and community question paper archives without paywalls or sponsored ranking distortion. The college admission predictor stays disabled until verified JoSAA/MCC cutoff data is loaded.",
                'boilerplate'
              )}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedText === 'boilerplate' ? 'Copied!' : 'Copy Boilerplate'}
            </button>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl text-sm text-gray-700 dark:text-gray-300 leading-relaxed border border-gray-200 dark:border-gray-700">
            CareerPilot (<strong>careerpilot.software</strong>) is an independent, student-first higher education and career guidance platform for Indian students from Class 10 to early career. Founded in 2025 by Mantu Kumar at Lovely Professional University in Punjab, CareerPilot offers open access to 10 national entrance exam hubs, 6 career roadmaps, 12 practical student guides, an AISHE-backed directory of over 71,000 Indian higher education institutions, and community question paper archives without paywalls or sponsored ranking distortion. The college admission predictor stays disabled until verified JoSAA/MCC cutoff data is loaded.
          </div>
        </section>

        {/* Editorial Scope & Coverage Summary */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-sm mb-10 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary-600" />
            Editorial Scope &amp; Public Reference Coverage
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            Journalists, education writers, and researchers referencing CareerPilot can point directly to our open web documentation across national entrance examinations (JEE Main, JEE Advanced, NEET UG, GATE, CAT, UPSC CSE, CUET UG, CLAT, BITSAT, and WBJEE), stream-selection eligibility rules, and statutory institution metadata indexed from AISHE and NIRF disclosures.
          </p>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            Every examination hub states its last-updated date alongside primary conducting-body URLs rather than publishing unverified speculative schedules. Individual college directory records preserve statutory registration identifiers while keeping unverified institutional profiles marked non-indexable until manual verification finishes.
          </p>
        </section>

        {/* Brand & Attribution Guidelines */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-sm mb-10 space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            Media Citation &amp; Logo Usage Guidelines
          </h2>
          <ul className="space-y-2.5 text-sm text-gray-700 dark:text-gray-300 leading-relaxed list-disc list-inside">
            <li><strong>Naming &amp; Attribution:</strong> Refer to the platform as &ldquo;CareerPilot&rdquo; (single CamelCase word) and link citations to <code>https://careerpilot.software</code> or the specific referenced hub URL.</li>
            <li><strong>Logo Integrity:</strong> Maintain clear space equal to at least half the mark width around the 512&times;512 PNG symbol, use light neutrals or slate dark surfaces (<code>#0F172A</code>) for contrast, and avoid stretching or recoloring the mark.</li>
            <li><strong>Neutrality Context:</strong> Coverage should not imply paid ranking partnerships, university sponsorship, or endorsement by statutory bodies such as NTA, IIT JAB, UPSC, UGC, or NIC. CareerPilot does not sell sponsored placement or student leads.</li>
            <li><strong>Corrections &amp; Clarifications:</strong> If a cited CareerPilot page requires an urgent factual amendment, please note our public <Link to="/corrections" className="text-primary-600 dark:text-primary-400 underline">Corrections Policy</Link> alongside our <Link to="/methodology" className="text-primary-600 dark:text-primary-400 underline">Methodology</Link> documentation.</li>
          </ul>
        </section>

        {/* Brand Assets Section */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-sm mb-10">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            Logos & Graphical Assets
          </h2>

          <div className="grid sm:grid-cols-2 gap-6">
            {/* Logo Card 1 */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-between">
              <div className="h-28 flex items-center justify-center">
                <img
                  src="/logo512.png"
                  alt="CareerPilot Primary Logo"
                  className="max-h-24 max-w-full object-contain"
                />
              </div>
              <div className="mt-4 w-full">
                <div className="text-sm font-bold text-gray-900 dark:text-white">Primary Symbol (512x512 PNG)</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-3">Hi-res square logo for web and print</div>
                <a
                  href="/logo512.png"
                  download="careerpilot-logo512.png"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PNG
                </a>
              </div>
            </div>

            {/* Logo Card 2 */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-between">
              <div className="h-28 flex items-center justify-center">
                <img
                  src="/favicon-48.png"
                  alt="CareerPilot App Icon"
                  className="w-16 h-16 object-contain"
                />
              </div>
              <div className="mt-4 w-full">
                <div className="text-sm font-bold text-gray-900 dark:text-white">App Favicon (48x48 PNG)</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-3">Google-optimized search icon asset</div>
                <a
                  href="/favicon-48.png"
                  download="careerpilot-favicon-48.png"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PNG
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Color Palette Section */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-sm mb-10">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            Brand Color Palette
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {colors.map((c) => (
              <div key={c.name} className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                <div className={`h-20 ${c.classBg} flex items-end p-2.5`}>
                  <span className={`text-xs font-mono font-bold ${c.text}`}>
                    {c.hex}
                  </span>
                </div>
                <div className="p-3 bg-white dark:bg-gray-900">
                  <div className="text-xs font-bold text-gray-900 dark:text-white">{c.name}</div>
                  <button
                    onClick={() => handleCopy(c.hex, c.name)}
                    className="text-[11px] text-primary-600 dark:text-primary-400 hover:underline mt-0.5 block"
                  >
                    {copiedText === c.name ? 'Copied!' : 'Copy Hex'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Media Contact Section */}
        <section className="bg-gradient-to-br from-indigo-50 to-primary-100 dark:from-gray-800 dark:to-gray-850 rounded-2xl p-8 border border-indigo-200 dark:border-gray-700 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-700 dark:text-primary-300 uppercase tracking-wider mb-1">
                <Mail className="w-4 h-4" />
                Press & Media Contact
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                Journalist & Editorial Inquiries
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 max-w-xl">
                For interviews, comments on student admission trends, or partnership queries, contact Mantu Kumar directly. We aim to acknowledge general support requests within 3 business days.
              </p>
            </div>
            <a
              href={`mailto:${SITE_CONFIG.emails.primary}?subject=Press%20Inquiry%20-%20CareerPilot`}
              className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold inline-flex items-center gap-2 flex-shrink-0 shadow-sm transition-colors"
            >
              <Mail className="w-4 h-4" />
              Email Press Desk
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PressPage;
