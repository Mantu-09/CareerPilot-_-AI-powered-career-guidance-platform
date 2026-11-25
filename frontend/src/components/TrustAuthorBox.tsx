import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ExternalLink, Mail } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

interface TrustAuthorBoxProps {
  currentPath: '/methodology' | '/editorial-policy' | '/corrections';
}

export const TrustAuthorBox: React.FC<TrustAuthorBoxProps> = ({ currentPath }) => {
  const trustLinks = [
    { path: '/methodology', label: 'Methodology' },
    { path: '/editorial-policy', label: 'Editorial Policy' },
    { path: '/corrections', label: 'Corrections' },
    { path: '/colleges/transparency', label: 'Neutrality Charter' },
    { path: '/about', label: 'About CareerPilot' },
    { path: '/contact', label: 'Contact' },
  ];

  return (
    <aside className="mt-10 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 p-6 space-y-4">
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-primary-600 dark:text-primary-400 shrink-0 mt-0.5" />
        <div>
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Who Maintains CareerPilot&apos;s Educational Standards?
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 leading-relaxed">
            <strong>Mantu Kumar</strong> — Computer Science &amp; Engineering student at{' '}
            <strong>Lovely Professional University (LPU)</strong>, who builds full-stack and
            AI-powered web applications. CareerPilot is operated as an independent sole
            proprietorship in India with zero paid college ranking placements.
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs font-medium text-primary-700 dark:text-primary-300">
            <a
              href="https://github.com/Mantu-09"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
            >
              GitHub (@Mantu-09) <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={`mailto:${SITE_CONFIG.emails.primary}`}
              className="inline-flex items-center gap-1 hover:underline"
            >
              <Mail className="w-3 h-3" /> {SITE_CONFIG.emails.primary}
            </a>
          </div>
        </div>
      </div>

      <nav aria-label="Editorial trust pages" className="pt-4 border-t border-gray-200 dark:border-gray-700 flex flex-wrap gap-2">
        {trustLinks.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            aria-current={item.path === currentPath ? 'page' : undefined}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              item.path === currentPath
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-primary-400'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default TrustAuthorBox;
