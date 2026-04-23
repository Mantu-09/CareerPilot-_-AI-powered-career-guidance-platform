import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import SEOHead from './SEOHead';
import { getSEOMetadata } from '../metadata/seoConfig';

const SEORouter: React.FC = () => {
  const location = useLocation();

  const metadata = getSEOMetadata(location.pathname);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <SEOHead
      title={metadata.title}
      description={metadata.description}
      keywords={metadata.keywords}
      ogImage={metadata.ogImage}
      ogType={metadata.ogType}
      canonicalUrl={metadata.canonicalUrl}
      robots={metadata.robots}
      jsonLd={metadata.schema}
    />
  );
};

export default SEORouter;
