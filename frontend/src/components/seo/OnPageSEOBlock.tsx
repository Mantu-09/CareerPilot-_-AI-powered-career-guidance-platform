import React from 'react';
import { useLocation } from 'react-router-dom';
import seoRoutes from '../../data/seoRoutes.json';

const OnPageSEOBlock: React.FC = () => {
  const location = useLocation();
  const currentRoute = seoRoutes.find((r) => r.path === location.pathname);

  if (!currentRoute) return null;
  if (!currentRoute.h1 && !currentRoute.bodyContent) return null;

  return (
    <section 
      className="bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8 px-4 sm:px-6 lg:px-8 mt-12"
      aria-label="About this page"
    >
      <div className="max-w-7xl mx-auto">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">About This Page</p>
        {currentRoute.h1 && (
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 leading-snug">
            {currentRoute.h1}
          </h2>
        )}
        {currentRoute.bodyContent && (
          <div 
            className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-relaxed text-sm" 
            dangerouslySetInnerHTML={{ __html: currentRoute.bodyContent }} 
          />
        )}
      </div>
    </section>
  );
};

export default OnPageSEOBlock;
