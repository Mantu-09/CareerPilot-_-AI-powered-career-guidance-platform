/**
 * SEOHead Component
 * Reusable React component for managing SEO metadata using react-helmet-async
 *
 * Usage:
 * <SEOHead
 *   title="Page Title"
 *   description="Page description"
 *   keywords={['keyword1', 'keyword2']}
 *   ogImage="https://example.com/image.png"
 *   canonicalUrl="https://careerpilot.software/page"
 * />
 */

import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string[];
  ogImage?: string;
  ogType?: string;
  canonicalUrl?: string;
  author?: string;
  ogSiteName?: string;
  twitterHandle?: string;
  locale?: string;
  robots?: string;
  jsonLd?: any;
  ogImageWidth?: number;
  ogImageHeight?: number;
  articlePublishedTime?: string;
  articleModifiedTime?: string;
  articleAuthor?: string;
  noindex?: boolean;
}

const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  keywords = [],
  ogImage = 'https://careerpilot.software/og-image-default.png',
  ogType = 'website',
  canonicalUrl = '',
  author = 'CareerPilot',
  ogSiteName = 'CareerPilot',
  twitterHandle = '@careerpilot_in',
  locale = 'en_IN',
  robots,
  jsonLd,
  ogImageWidth = 1200,
  ogImageHeight = 630,
  articlePublishedTime,
  articleModifiedTime,
  articleAuthor,
  noindex = false,
}) => {
  const keywordString = keywords.join(', ');

  // Enforce 60-char title cap for Google SERP display
  const safeTitle = title.length > 60 ? title.slice(0, 57) + '...' : title;
  // Enforce 160-char description cap
  const safeDescription = description.length > 160 ? description.slice(0, 157) + '...' : description;

  const robotsContent = robots || (noindex
    ? 'noindex,nofollow'
    : 'index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1');

  return (
    <Helmet>
      {/* ── Basic Meta Tags ─────────────────────────────────────────────── */}
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{safeTitle}</title>
      <meta name="description" content={safeDescription} />
      {keywords.length > 0 && <meta name="keywords" content={keywordString} />}
      <meta name="author" content={author} />
      <meta name="language" content="English" />
      <meta name="theme-color" content="#4F46E5" />
      <meta name="application-name" content="CareerPilot" />
      <meta name="generator" content="CareerPilot React App" />

      {/* ── Robot Directives ────────────────────────────────────────────── */}
      <meta name="robots" content={robotsContent} />
      <meta name="googlebot" content={robotsContent} />

      {/* ── Canonical URL ──────────────────────────────────────────────── */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {/* ── Open Graph (Facebook, LinkedIn, WhatsApp) ───────────────────── */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={safeTitle} />
      <meta property="og:description" content={safeDescription} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={safeTitle} />
      <meta property="og:image:width" content={String(ogImageWidth)} />
      <meta property="og:image:height" content={String(ogImageHeight)} />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:url" content={canonicalUrl || 'https://careerpilot.software'} />
      <meta property="og:site_name" content={ogSiteName} />
      <meta property="og:locale" content={locale} />
      {/* Secondary locale for Hindi-speaking users in India */}
      <meta property="og:locale:alternate" content="hi_IN" />

      {/* ── Article-specific Open Graph (for blog/news pages) ──────────── */}
      {ogType === 'article' && articlePublishedTime && (
        <meta property="article:published_time" content={articlePublishedTime} />
      )}
      {ogType === 'article' && articleModifiedTime && (
        <meta property="article:modified_time" content={articleModifiedTime} />
      )}
      {ogType === 'article' && articleAuthor && (
        <meta property="article:author" content={articleAuthor} />
      )}

      {/* ── Twitter Card ────────────────────────────────────────────────── */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={safeTitle} />
      <meta name="twitter:description" content={safeDescription} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content={safeTitle} />
      <meta name="twitter:creator" content={twitterHandle} />
      <meta name="twitter:site" content={twitterHandle} />

      {/* ── India / Geographic Meta ──────────────────────────────────────── */}
      <meta name="geo.region" content="IN" />
      <meta name="geo.placename" content="India" />
      <meta name="ICBM" content="20.5937, 78.9629" />
      <meta name="DC.language" content="en" />

      {/* ── Mobile / PWA ────────────────────────────────────────────────── */}
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content="CareerPilot" />
      <meta name="format-detection" content="telephone=no" />

      {/* ── JSON-LD Structured Data ──────────────────────────────────────── */}
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(Array.isArray(jsonLd) ? jsonLd : [jsonLd])}
        </script>
      )}
    </Helmet>
  );
};

export default SEOHead;
