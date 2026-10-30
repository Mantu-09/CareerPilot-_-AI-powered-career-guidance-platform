import React from 'react';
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
        <meta name="robots" content="noindex, follow" />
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
                <span className="text-gray-500">{guide.frontmatter.datePublished}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GuideCategoryPage;
