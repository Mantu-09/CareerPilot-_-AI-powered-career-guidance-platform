import os

files = {
    'frontend/src/pages/guides/GuidesIndexPage.tsx': """import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { getPublishedGuides } from '../../content/guides';

const GuidesIndexPage: React.FC = () => {
  const published = getPublishedGuides();
  const categories = Array.from(new Set(published.map(g => g.frontmatter.category)));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12">
      <Helmet>
        <title>Career Guides & Resources | CareerPilot</title>
        <meta name="description" content="Read expert guides on choosing a stream, entrance exams, college selection, and career planning." />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Career Guides & Resources</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">Expert advice on navigating the Indian education system, exams, and early career choices.</p>
        </div>

        {categories.map(cat => (
          <div key={cat} className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">{cat}</h2>
              <Link to={`/guides/category/${encodeURIComponent(cat.toLowerCase())}`} className="text-blue-600 dark:text-blue-400 font-medium hover:underline">View All &rarr;</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {published.filter(g => g.frontmatter.category === cat).slice(0, 3).map(guide => (
                <Link key={guide.frontmatter.slug} to={`/guides/${guide.frontmatter.slug}`} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{guide.frontmatter.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">{guide.frontmatter.description}</p>
                  <span className="text-blue-600 dark:text-blue-400 text-sm font-medium">Read article</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GuidesIndexPage;
""",

    'frontend/src/pages/guides/GuideCategoryPage.tsx': """import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams, Navigate } from 'react-router-dom';
import { getPublishedGuides } from '../../content/guides';

const GuideCategoryPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const published = getPublishedGuides();
  const catMapping = new Map(published.map(g => [g.frontmatter.category.toLowerCase(), g.frontmatter.category]));
  
  const categoryName = catMapping.get(categorySlug || '');
  if (!categoryName) return <Navigate to="/404" replace />;
  
  const categoryGuides = published.filter(g => g.frontmatter.category === categoryName);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12">
      <Helmet>
        <title>{categoryName} Guides | CareerPilot</title>
        <meta name="description" content={`Read all our guides on ${categoryName}.`} />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link to="/guides" className="text-sm text-blue-600 dark:text-blue-400 hover:underline mb-4 inline-block">&larr; Back to Hub</Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{categoryName}</h1>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoryGuides.map(guide => (
            <Link key={guide.frontmatter.slug} to={`/guides/${guide.frontmatter.slug}`} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{guide.frontmatter.title}</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">{guide.frontmatter.description}</p>
              <div className="flex justify-between items-center text-sm">
                <span className="text-blue-600 dark:text-blue-400 font-medium">Read article</span>
                <span className="text-gray-500">{new Date(guide.frontmatter.datePublished).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GuideCategoryPage;
""",

    'frontend/src/pages/guides/GuideArticlePage.tsx': """import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams, Navigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getGuideBySlug } from '../../content/guides';

const GuideArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const guide = getGuideBySlug(slug || '');
  const forcePublish = import.meta.env?.VITE_DEV_PUBLISH_ALL === 'true';

  if (!guide || (guide.frontmatter.status === 'draft' && !forcePublish)) {
    return <Navigate to="/404" replace />;
  }

  const fm = guide.frontmatter;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pt-20 pb-12">
      <Helmet>
        <title>{fm.title} | CareerPilot Guides</title>
        <meta name="description" content={fm.description} />
      </Helmet>
      
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="mb-6 text-sm text-gray-500">
          <Link to="/guides" className="hover:text-blue-600">Guides</Link>
          <span className="mx-2">&rsaquo;</span>
          <Link to={`/guides/category/${encodeURIComponent(fm.category.toLowerCase())}`} className="hover:text-blue-600">{fm.category}</Link>
        </nav>
        
        <header className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4 leading-tight">{fm.title}</h1>
          <div className="flex items-center text-gray-500 text-sm space-x-4">
            <span>By {fm.author}</span>
            <span>&bull;</span>
            <span>Updated {new Date(fm.dateModified).toLocaleDateString()}</span>
          </div>
        </header>
        
        <div className="prose prose-blue dark:prose-invert max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {guide.content}
          </ReactMarkdown>
        </div>
        
        <hr className="my-10 border-gray-200 dark:border-gray-800" />
        <p className="text-xs text-gray-400 text-center">
          Disclaimer: This guide is for informational purposes. <Link to="/disclaimer" className="underline hover:text-gray-500">Read full disclaimer</Link>.
        </p>
      </article>
    </div>
  );
};

export default GuideArticlePage;
"""
}

for path, content in files.items():
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)

print("Generated UI components successfully.")
