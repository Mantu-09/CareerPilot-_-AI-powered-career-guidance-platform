import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams, Navigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getGuideBySlug, getPublishedGuides } from '../../content/guides';
import { getSEOMetadata } from '../../seo';

const GuideArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const guide = getGuideBySlug(slug || '');
  const forcePublish = import.meta.env?.VITE_DEV_PUBLISH_ALL === 'true';

  if (!guide || (guide.frontmatter.status === 'draft' && !forcePublish)) {
    return <Navigate to="/404" replace />;
  }

  const fm = guide.frontmatter;
  const seo = getSEOMetadata(`/guides/${fm.slug}`);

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
        <link rel="canonical" href={seo.canonicalUrl || `https://careerpilot.software/guides/${fm.slug}`} />
        {seo.schema && Array.isArray(seo.schema) && seo.schema.map((s, idx) => (
          <script key={idx} type="application/ld+json">
            {JSON.stringify(s)}
          </script>
        ))}
      </Helmet>
      
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="mb-6 text-sm text-gray-500">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <span className="mx-2">&rsaquo;</span>
          <Link to="/guides" className="hover:text-blue-600">Guides</Link>
          <span className="mx-2">&rsaquo;</span>
          <Link to={`/guides/category/${encodeURIComponent(fm.category.toLowerCase())}`} className="hover:text-blue-600">{fm.category}</Link>
        </nav>
        
        <header className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4 leading-tight">{fm.title}</h1>
          <div className="flex flex-wrap items-center text-gray-500 dark:text-gray-400 text-sm gap-x-3 gap-y-1">
            <span>By {fm.author.includes('Mantu Kumar') ? fm.author : `Mantu Kumar (${fm.author})`}</span>
            <span>&bull;</span>
            <span>{fm.verifiedOn ? `Last verified: ${fm.verifiedOn}` : `Last updated: ${fm.dateModified}`}</span>
          </div>
        </header>

        <div className="prose prose-blue dark:prose-invert max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {guide.content.includes('\n\n## ') ? guide.content.slice(0, guide.content.indexOf('\n\n## ')) : guide.content}
          </ReactMarkdown>
        </div>

        {fm.keyFacts && fm.keyFacts.length > 0 && (
          <section className="my-8 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
              {fm.verifiedOn ? 'What Are the Key Verified Facts in This Guide?' : 'What Are the Key Takeaways in This Guide?'}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 dark:border-gray-700 text-xs uppercase text-gray-600 dark:text-gray-300">
                  <tr>
                    <th scope="col" className="py-2 pr-4 font-semibold">Topic</th>
                    <th scope="col" className="py-2 font-semibold">{fm.verifiedOn ? 'Verified Summary' : 'Recommendation'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {fm.keyFacts.map((fact, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-4 font-semibold text-gray-900 dark:text-white">{fact.label}</td>
                      <td className="py-2.5 text-gray-700 dark:text-gray-300">{fact.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {guide.content.includes('\n\n## ') && (
          <div className="prose prose-blue dark:prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
              {guide.content.slice(guide.content.indexOf('\n\n## ') + 2)}
            </ReactMarkdown>
          </div>
        )}

        {fm.faqs && fm.faqs.length > 0 && (
          <section className="mt-10 pt-8 border-t border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Frequently Asked Questions: What Do Students Ask Most?
            </h2>
            <div className="space-y-4">
              {fm.faqs.map((faq, idx) => (
                <div key={idx} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-base mb-1.5">{faq.question}</h3>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        
                {/* Related Guides for Discoverability */}
        <section className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Which Related Guides &amp; Resources Should You Read Next?</h2>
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
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center mb-2">
          <Link to="/methodology" className="underline hover:text-primary-600">Methodology</Link>
          {' · '}
          <Link to="/editorial-policy" className="underline hover:text-primary-600">Editorial Policy</Link>
          {' · '}
          <Link to="/corrections" className="underline hover:text-primary-600">Report a Correction</Link>
        </p>
        <p className="text-xs text-gray-400 text-center">
          Disclaimer: This guide is for informational purposes. <Link to="/disclaimer" className="underline hover:text-gray-500">Read full disclaimer</Link>.
        </p>
      </article>
    </div>
  );
};

export default GuideArticlePage;
