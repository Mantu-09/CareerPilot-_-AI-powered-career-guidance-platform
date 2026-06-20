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
  jsonLd
}) => {
  const keywordString = keywords.join(', ');

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywordString} />
      <meta name="author" content={author} />
      <meta name="language" content="English" />
      <meta name="theme-color" content="#3b82f6" />
      
      {/* Robot Meta Tags */}
      {robots && <meta name="robots" content={robots} />}
      {!robots && <meta name="robots" content="index,follow" />}
      
      {/* Canonical URL — only emitted when explicitly set for this route */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      
      {/* Open Graph Meta Tags */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={title} />
      <meta property="og:url" content={canonicalUrl || 'https://careerpilot.software'} />
      <meta property="og:site_name" content={ogSiteName} />
      <meta property="og:locale" content={locale} />
      
      {/* Twitter Card Meta Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:creator" content={twitterHandle} />
      <meta name="twitter:site" content={twitterHandle} />
      
      {/* Additional Meta Tags for India */}
      <meta name="geo.region" content="IN" />
      <meta name="geo.placename" content="India" />
      
      {/* Page Title */}
      <title>{title}</title>
      
      {/* JSON-LD Structured Data */}
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
};

export default SEOHead;
