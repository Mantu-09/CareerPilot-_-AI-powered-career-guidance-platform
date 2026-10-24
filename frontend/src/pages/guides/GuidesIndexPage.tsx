import React from 'react';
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
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">CareerPilot expert guides and structured resources for Indian students navigating exams, college decisions, and career starts.</p>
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
