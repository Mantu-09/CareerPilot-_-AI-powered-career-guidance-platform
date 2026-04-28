import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface InternalLinkItem {
  path: string;
  anchor: string;
}

interface InternalLinkConfig {
  heading: string;
  links: InternalLinkItem[];
}

const INTERNAL_LINKS: Record<string, InternalLinkConfig> = {
  '/': {
    heading: 'Explore CareerPilot Features',
    links: [
      { path: '/colleges', anchor: 'Find and compare colleges in India' },
      { path: '/ai-chat', anchor: 'Get AI-based career guidance' },
      { path: '/assessment', anchor: 'Take a psychometric career test' },
      { path: '/teachers', anchor: 'Browse verified teachers and tutors' },
      { path: '/accommodation', anchor: 'FindPG student accommodation options' }
    ]
  },
  '/colleges': {
    heading: 'Related Career Resources',
    links: [
      { path: '/ai-chat', anchor: 'Ask AI career guide about colleges' },
      { path: '/study-planner', anchor: 'Plan your exam preparation schedule' },
      { path: '/papers', anchor: 'Practice with previous year papers' },
      { path: '/counselors', anchor: 'Talk to a career counselor online' },
      { path: '/accommodation', anchor: 'Find PG near your shortlisted college' }
    ]
  },
  '/ai-chat': {
    heading: 'Continue Your Career Planning',
    links: [
      { path: '/assessment', anchor: 'Take a career aptitude assessment' },
      { path: '/study-planner', anchor: 'Build your smart study timetable' },
      { path: '/colleges', anchor: 'Explore college options in India' },
      { path: '/counselors', anchor: 'Book an expert counseling session' }
    ]
  },
  '/assessment': {
    heading: 'Recommended Next Steps',
    links: [
      { path: '/ai-chat', anchor: 'Discuss your result with AI career guide' },
      { path: '/counselors', anchor: 'Get expert interpretation of your report' },
      { path: '/study-planner', anchor: 'Turn insights into a study plan' },
      { path: '/colleges', anchor: 'Shortlist colleges by career goals' }
    ]
  },
  '/teachers': {
    heading: 'Improve Learning Outcomes',
    links: [
      { path: '/home-tutors', anchor: 'Find home tuition in your city' },
      { path: '/study-planner', anchor: 'Use study planner with your tutor' },
      { path: '/papers', anchor: 'Practice exam papers with guidance' },
      { path: '/counselors', anchor: 'Combine tutoring with career counseling' }
    ]
  },
  '/home-tutors': {
    heading: 'Related Learning Services',
    links: [
      { path: '/teachers', anchor: 'Explore the teacher directory' },
      { path: '/papers', anchor: 'Download previous year papers' },
      { path: '/study-planner', anchor: 'Create a personalized study plan' },
      { path: '/ai-chat', anchor: 'Ask AI for exam strategy support' }
    ]
  },
  '/papers': {
    heading: 'Get More from Practice',
    links: [
      { path: '/study-planner', anchor: 'Build a revision schedule from papers' },
      { path: '/ai-chat', anchor: 'Ask AI to explain tough questions' },
      { path: '/teachers', anchor: 'Find tutors for weak topics' },
      { path: '/colleges', anchor: 'Use exam prep for college admissions' }
    ]
  },
  '/accommodation': {
    heading: 'Student Living Essentials',
    links: [
      { path: '/roommates', anchor: 'Find compatible student roommates' },
      { path: '/colleges', anchor: 'Explore colleges near your stay' },
      { path: '/home', anchor: 'Return to CareerPilot home resources' }
    ]
  },
  '/roommates': {
    heading: 'Plan Your Student Move',
    links: [
      { path: '/accommodation', anchor: 'Search PG and hostel options' },
      { path: '/colleges', anchor: 'Find colleges in your target city' },
      { path: '/jobs', anchor: 'Explore internships while relocating' }
    ]
  },
  '/study-planner': {
    heading: 'Stay Exam Ready',
    links: [
      { path: '/papers', anchor: 'Practice with previous year papers' },
      { path: '/ai-chat', anchor: 'Get AI-led study recommendations' },
      { path: '/assessment', anchor: 'Align plan with aptitude report' },
      { path: '/teachers', anchor: 'Work with expert tutors' }
    ]
  },
  '/counselors': {
    heading: 'Build Your Career Strategy',
    links: [
      { path: '/assessment', anchor: 'Start with a psychometric assessment' },
      { path: '/ai-chat', anchor: 'Ask AI career guide follow-up questions' },
      { path: '/colleges', anchor: 'Explore college admission pathways' },
      { path: '/jobs', anchor: 'Track job and internship opportunities' }
    ]
  }
};

const normalizePath = (pathname: string): string => {
  if (pathname === '/home') return '/';
  if (pathname.startsWith('/roommate/')) return '/roommates';
  if (pathname.startsWith('/accommodation/')) return '/accommodation';
  if (pathname.startsWith('/teachers/')) return '/teachers';
  if (pathname.startsWith('/papers/')) return '/papers';
  return pathname;
};

const InternalLinksSection: React.FC = () => {
  const location = useLocation();
  const pageKey = normalizePath(location.pathname);
  const config = INTERNAL_LINKS[pageKey];

  if (!config) return null;

  return (
    <section className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{config.heading}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {config.links.map((link) => (
            <Link
              key={`${pageKey}-${link.path}-${link.anchor}`}
              to={link.path === '/home' ? '/' : link.path}
              className="text-sm text-primary-700 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 transition-colors"
            >
              {link.anchor}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default InternalLinksSection;
