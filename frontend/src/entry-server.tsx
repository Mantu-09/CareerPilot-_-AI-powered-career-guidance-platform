/**
 * SSR Entry Point for Guide pages.
 *
 * Compiled by `vite build --ssr --outDir build-ssr` (added to build:nocheck script).
 * Renders GuidesIndexPage, GuideCategoryPage, and GuideArticlePage using React 18
 * renderToStaticMarkup inside StaticRouter + Routes/Route — so useParams() resolves
 * correctly for slug and categorySlug, identical to browser rendering.
 * No Firebase, no auth context, no localStorage are referenced in this subtree.
 * postbuild.js require()s this bundle and calls renderGuides() to get an
 * { articles, hub, categories } map. It wraps each bodyHtml in the full HTML template
 * (head/canonical/OG/JSON-LD from buildRouteHtml), replaces <div id="root"></div>
 * with the SSR output, and writes build/guides/<slug>/index.html.
 * React hydrates on the client without mismatch: same article data, same component.
 */

import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

// Pure TypeScript objects — no browser APIs
import { getPublishedGuides } from './content/guides';
import GuidesIndexPage from './pages/guides/GuidesIndexPage';
import GuideCategoryPage from './pages/guides/GuideCategoryPage';
import GuideArticlePage from './pages/guides/GuideArticlePage';

/**
 * Render a path using the same Routes tree the browser uses.
 * StaticRouter + Routes/Route ensures useParams resolves the slug correctly.
 */
function renderPath(urlPath: string): string {
  const helmetContext: Record<string, unknown> = {};
  return renderToStaticMarkup(
    React.createElement(
      HelmetProvider,
      { context: helmetContext },
      React.createElement(
        StaticRouter,
        { location: urlPath },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, { path: '/guides', element: React.createElement(GuidesIndexPage) }),
          React.createElement(Route, { path: '/guides/category/:categorySlug', element: React.createElement(GuideCategoryPage) }),
          React.createElement(Route, { path: '/guides/:slug', element: React.createElement(GuideArticlePage) }),
        )
      )
    )
  );
}

export interface RenderedGuide {
  path: string;
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  category: string;
  author: string;
  bodyHtml: string;
}

export interface RenderedHub {
  path: string;
  title: string;
  description: string;
  bodyHtml: string;
}

/** Main export: render all published articles, hub, and category pages. */
export function renderGuides(): {
  articles: RenderedGuide[];
  hub: RenderedHub;
  categories: RenderedHub[];
} {
  const published = getPublishedGuides();

  const hub: RenderedHub = {
    path: '/guides',
    title: 'Career Guides & Resources | CareerPilot',
    description: 'Read expert guides on choosing a stream, entrance exams, college selection, and career planning.',
    bodyHtml: renderPath('/guides'),
  };

  const categoryNames = Array.from(new Set(published.map(g => g.frontmatter.category)));
  const categories: RenderedHub[] = categoryNames.map(cat => {
    const catSlug = encodeURIComponent(cat.toLowerCase());
    return {
      path: `/guides/category/${catSlug}`,
      title: `${cat} Guides | CareerPilot`,
      description: `Read all our guides on ${cat}.`,
      bodyHtml: renderPath(`/guides/category/${catSlug}`),
    };
  });

  const articles: RenderedGuide[] = published.map(guide => {
    const fm = guide.frontmatter;
    return {
      path: `/guides/${fm.slug}`,
      slug: fm.slug,
      title: `${fm.title} | CareerPilot Guides`,
      description: fm.description,
      datePublished: fm.datePublished,
      dateModified: fm.dateModified,
      category: fm.category,
      author: fm.author,
      bodyHtml: renderPath(`/guides/${fm.slug}`),
    };
  });

  return { articles, hub, categories };
}
