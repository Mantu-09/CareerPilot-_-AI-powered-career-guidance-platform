import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams, Navigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getGuideBySlug } from '../../content/guides';

const GuideArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const guide = getGuideBySlug(slug || '');
  const forcePublish = import.meta.env?.VITE_DEV_PUBLISH_ALL === 'true';

  // If not found or if it's draft and DEV_PUBLISH_ALL is false, 404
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
          <span className="mx-2">›</span>
          <Link to={/guides/category/} className="hover:text-blue-600">{fm.category}</Link>
        </nav>
        
        <header className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4 leading-tight">{fm.title}</h1>
          <div className="flex items-center text-gray-500 text-sm space-x-4">
            <span>By {fm.author}</span>
            <span>•</span>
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
