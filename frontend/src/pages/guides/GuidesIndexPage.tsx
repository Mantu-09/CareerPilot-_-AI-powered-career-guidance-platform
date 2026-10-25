import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { getPublishedGuides } from '../../content/guides';

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  'Choosing a Stream and Career':
    'Deciding between Science (PCM, PCB, PCMB), Commerce, and Humanities after Class 10 sets the foundation for your undergraduate options. Our stream selection guides help students assess their quantitative aptitude, subject interests, and long-term career aspirations without succumbing to parental pressure or social stigma. Learn how different subjects translate into real-world career paths across technology, medicine, finance, law, design, and civil services in India.',
  'College Selection':
    'Navigating university admissions in India requires cutting through aggressive promotional marketing and understanding verifiable quality metrics. Our college selection guides explain how to objectively analyze government rankings, decipher audited placement reports, evaluate faculty credentials, and determine total return on educational investment across government and private institutions.',
  'Job Search & Career Launch':
    'Transitioning from university coursework into a rewarding internship or full-time corporate role requires proactive preparation well before final-year placement drives begin. Our career launch guides provide actionable blueprints for crafting ATS-friendly resumes, optimizing professional LinkedIn profiles, building competitive technical portfolios, and preparing for campus recruitment cycles.',
};

const GuidesIndexPage: React.FC = () => {
  const published = getPublishedGuides();
  const categories = Array.from(new Set(published.map(g => g.frontmatter.category)));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12">
      <Helmet>
        <title>Career Guides for Indian Students | CareerPilot</title>
        <meta name="description" content="Comprehensive career guides covering stream selection, college choice, resume writing, internships and placement preparation for Indian students." />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-12 max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            Career Guides for Indian Students
          </h1>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 mb-3 leading-relaxed">
            Welcome to CareerPilot Career Guides, an independent educational knowledge base crafted specifically for Indian secondary and college students. Choosing the right educational path and navigating career milestones can be confusing with overwhelming opinions, changing admission policies, and marketing-driven claims. Our guides provide transparent, practical frameworks based on official regulatory data, industry benchmarks, and student realities to help you make informed decisions about your academic and professional journey.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            Whether you are deciding which subject stream to choose after Class 10, evaluating engineering and medical colleges across India, or preparing for your first off-campus internship interview, our structured guides offer actionable checklists and practical steps.
          </p>
        </header>

        {categories.map(cat => (
          <section key={cat} className="mb-14">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                <Link to={`/guides/category/${encodeURIComponent(cat.toLowerCase().replace(/\s+/g, '-'))}`} className="hover:text-primary-600 transition-colors">
                  {cat}
                </Link>
              </h2>
              <Link to={`/guides/category/${encodeURIComponent(cat.toLowerCase().replace(/\s+/g, '-'))}`} className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                View All &rarr;
              </Link>
            </div>
            {CATEGORY_DESCRIPTIONS[cat] && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 leading-relaxed max-w-4xl">
                {CATEGORY_DESCRIPTIONS[cat]}
              </p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {published.filter(g => g.frontmatter.category === cat).map(guide => (
                <Link
                  key={guide.frontmatter.slug}
                  to={`/guides/${guide.frontmatter.slug}`}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md hover:border-primary-400 transition-all flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 leading-snug">
                      {guide.frontmatter.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">
                      {guide.frontmatter.description}
                    </p>
                  </div>
                  <span className="text-primary-600 dark:text-primary-400 text-sm font-semibold inline-flex items-center gap-1">
                    Read guide &rarr;
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default GuidesIndexPage;
