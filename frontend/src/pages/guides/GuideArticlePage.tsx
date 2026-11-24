import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams, Navigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getGuideBySlug, getPublishedGuides } from '../../content/guides';

const GuideArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const guide = getGuideBySlug(slug || '');
  const forcePublish = import.meta.env?.VITE_DEV_PUBLISH_ALL === 'true';

  if (!guide || (guide.frontmatter.status === 'draft' && !forcePublish)) {
    return <Navigate to="/404" replace />;
  }

  const fm = guide.frontmatter;

  let skippedFirstH1 = false;
  const normalizeHeading = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const normalizedTitle = normalizeHeading(fm.title);

  const getText = (node: any): string => {
    if (!node) return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(getText).join('');
    if (node.props && node.props.children) return getText(node.props.children);
    return '';
  };

  const markdownComponents = {
    h1: ({ children, ...props }: any) => {
      const text = getText(children);
      if (!skippedFirstH1 && normalizeHeading(text) === normalizedTitle) {
        skippedFirstH1 = true;
        return null;
      }
      return <h2 {...props}>{children}</h2>;
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pt-20 pb-12">
      <Helmet>
        <title>{(fm.metaTitle ? `${fm.metaTitle} | CareerPilot` : `${fm.title} | CareerPilot`).slice(0, 65)}</title>
        <meta name="description" content={fm.description.slice(0, 155)} />
      </Helmet>
      
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="mb-6 text-sm text-gray-500">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <span className="mx-2">&rsaquo;</span>
          <Link to="/guides" className="hover:text-blue-600">Guides</Link>
          <span className="mx-2">&rsaquo;</span>
          <Link to={`/guides/category/${encodeURIComponent(fm.category.toLowerCase())}`} className="hover:text-blue-600">{fm.category}</Link>
        </nav>
        
        <header className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4 leading-tight">{fm.title}</h1>
          <div className="flex items-center text-gray-500 text-sm space-x-4">
            <span>By {fm.author}</span>
            <span>&bull;</span>
            <span>Updated {fm.dateModified}</span>
          </div>
        </header>
        
        <div className="prose prose-blue dark:prose-invert max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {guide.content}
          </ReactMarkdown>
        </div>
        
                {/* Related Guides for Discoverability */}
        <section className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Related Guides & Resources</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {getPublishedGuides()
              .filter(g => g.frontmatter.slug !== fm.slug)
              .slice(0, 3)
              .map(rel => (
                <Link
                  key={rel.frontmatter.slug}
                  to={`/guides/${rel.frontmatter.slug}`}
                  className="block p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 hover:border-primary-400 dark:hover:border-primary-500 transition-colors"
                >
                  <span className="text-[10px] font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider block mb-1">
                    {rel.frontmatter.category}
                  </span>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white leading-snug line-clamp-2 mb-2">
                    {rel.frontmatter.title}
                  </h3>
                  <span className="text-xs text-primary-600 dark:text-primary-400 font-medium inline-flex items-center gap-1">
                    Read Guide &rarr;
                  </span>
                </Link>
              ))}
          </div>
        </section>

        <hr className="my-10 border-gray-200 dark:border-gray-800" />
        <p className="text-xs text-gray-400 text-center">
          Disclaimer: This guide is for informational purposes. <Link to="/disclaimer" className="underline hover:text-gray-500">Read full disclaimer</Link>.
        </p>
      </article>
    </div>
  );
};

export default GuideArticlePage;
