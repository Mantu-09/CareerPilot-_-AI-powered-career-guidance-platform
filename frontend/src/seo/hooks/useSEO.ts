/**
 * useSEO Hook
 * Custom hook for managing SEO metadata on a per-route basis
 */

import { useEffect } from 'react';
import { SEOMetadata } from '../metadata/seoConfig';

export function useSEO(metadata: SEOMetadata) {
  useEffect(() => {
    const dynamicSchemaId = 'careerpilot-dynamic-jsonld';

    // Update document title
    document.title = metadata.title;

    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', metadata.description);
    }

    // Update keywords
    const metaKeywords = document.querySelector('meta[name="keywords"]');
    if (metaKeywords) {
      metaKeywords.setAttribute('content', metadata.keywords.join(', '));
    }

    // Update OpenGraph tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', metadata.title);
    }

    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) {
      ogDescription.setAttribute('content', metadata.description);
    }

    const ogImage = document.querySelector('meta[property="og:image"]');
    if (ogImage) {
      ogImage.setAttribute('content', metadata.ogImage);
    }

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) {
      ogUrl.setAttribute('content', metadata.canonicalUrl);
    }

    // Update Twitter tags
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) {
      twitterTitle.setAttribute('content', metadata.title);
    }

    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    if (twitterDescription) {
      twitterDescription.setAttribute('content', metadata.description);
    }

    const twitterImage = document.querySelector('meta[name="twitter:image"]');
    if (twitterImage) {
      twitterImage.setAttribute('content', metadata.ogImage);
    }

    // Update canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', metadata.canonicalUrl);

    // Update route-level JSON-LD for dynamic/detail pages
    const existingSchema = document.getElementById(dynamicSchemaId);
    if (metadata.schema) {
      if (existingSchema) {
        existingSchema.textContent = JSON.stringify(metadata.schema);
      } else {
        const schemaScript = document.createElement('script');
        schemaScript.id = dynamicSchemaId;
        schemaScript.type = 'application/ld+json';
        schemaScript.textContent = JSON.stringify(metadata.schema);
        document.head.appendChild(schemaScript);
      }
    } else if (existingSchema) {
      existingSchema.remove();
    }

    // Scroll to top
    window.scrollTo(0, 0);
  }, [metadata]);
}

export default useSEO;
