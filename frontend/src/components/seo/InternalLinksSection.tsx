import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const SHOW_EMPTY_NAV = import.meta.env.VITE_SHOW_EMPTY_NAV === 'true';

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
      { path: '/exam-calendar',  anchor: 'View JEE, NEET, UPSC entrance exam schedule' },
      { path: '/papers',         anchor: 'Practice with previous year question papers' },
      { path: '/jobs',           anchor: 'Explore student internships and jobs' },
      { path: '/about',          anchor: 'About CareerPilot' },
      { path: '/contact',        anchor: 'Contact CareerPilot' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/colleges',       anchor: 'Find and compare colleges in India' },
        { path: '/counselors',     anchor: 'Book expert career counselors online' },
        { path: '/teachers',       anchor: 'Browse qualified teachers and tutors' },
        { path: '/accommodation',  anchor: 'FindPG student accommodation options' },
        { path: '/paper-requests', anchor: 'Request missing question papers' },
      ] : []),
    ]
  },
  '/colleges': {
    heading: 'Related Career Resources',
    links: [
      { path: '/exam-calendar', anchor: 'Check upcoming entrance exam dates' },
      { path: '/papers',        anchor: 'Practice with previous year papers' },
      { path: '/jobs',          anchor: 'Explore internships for college students' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/counselors',    anchor: 'Talk to a career counselor online' },
        { path: '/accommodation', anchor: 'Find PG near your shortlisted college' },
      ] : []),
    ]
  },
  '/ai-chat': {
    heading: 'Continue Your Career Planning',
    links: [
      { path: '/exam-calendar', anchor: 'Check upcoming entrance exam dates' },
      { path: '/papers',        anchor: 'Practice with previous year papers' },
      { path: '/jobs',          anchor: 'Explore student internships and jobs' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/assessment',    anchor: 'Take a career aptitude assessment' },
        { path: '/study-planner', anchor: 'Build your smart study timetable' },
        { path: '/colleges',      anchor: 'Explore college options in India' },
        { path: '/counselors',    anchor: 'Book an expert counseling session' },
      ] : []),
    ]
  },
  '/assessment': {
    heading: 'Recommended Next Steps',
    links: [
      { path: '/jobs',          anchor: 'Explore internships matching your profile' },
      { path: '/papers',        anchor: 'Practice with previous year papers' },
      { path: '/exam-calendar', anchor: 'Check upcoming entrance exam dates' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/ai-chat',       anchor: 'Discuss your result with AI career guide' },
        { path: '/counselors',    anchor: 'Get expert interpretation of your report' },
        { path: '/colleges',      anchor: 'Shortlist colleges by career goals' },
      ] : []),
    ]
  },
  '/teachers': {
    heading: 'Improve Learning Outcomes',
    links: [
      { path: '/papers',        anchor: 'Practice exam papers with guidance' },
      { path: '/exam-calendar', anchor: 'Never miss an exam registration deadline' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/home-tutors',   anchor: 'Find home tuition in your city' },
        { path: '/counselors',    anchor: 'Combine tutoring with career counseling' },
      ] : []),
    ]
  },
  '/home-tutors': {
    heading: 'Related Learning Services',
    links: [
      { path: '/papers',        anchor: 'Download previous year papers' },
      { path: '/exam-calendar', anchor: 'Check JEE, NEET, board exam schedules' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/teachers',      anchor: 'Explore the teacher directory' },
        { path: '/counselors',    anchor: 'Book a career counseling session' },
      ] : []),
    ]
  },
  '/papers': {
    heading: 'Get More from Practice',
    links: [
      { path: '/exam-calendar',  anchor: 'Check upcoming exam dates and schedules' },
      { path: '/jobs',           anchor: 'Explore student internships and jobs' },
      { path: '/about',          anchor: 'About CareerPilot' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/paper-requests', anchor: 'Request papers that are missing from our library' },
        { path: '/teachers',       anchor: 'Find tutors for weak topics' },
        { path: '/counselors',     anchor: 'Get personalised exam strategy from counselors' },
      ] : []),
    ]
  },
  '/exam-calendar': {
    heading: 'Prepare for Your Exams',
    links: [
      { path: '/papers',        anchor: 'Download previous year question papers' },
      { path: '/jobs',          anchor: 'Explore student internships and jobs' },
      { path: '/about',          anchor: 'About CareerPilot' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/paper-requests', anchor: 'Request papers not yet in our library' },
        { path: '/teachers',      anchor: 'Find subject experts and tutors' },
        { path: '/counselors',    anchor: 'Get expert career and exam guidance' },
        { path: '/colleges',      anchor: 'Compare colleges accepting your exam score' },
      ] : []),
    ]
  },
  '/paper-requests': {
    heading: 'More Study Resources',
    links: [
      { path: '/papers',        anchor: 'Browse available question papers' },
      { path: '/exam-calendar', anchor: 'View all upcoming exam dates' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/teachers',      anchor: 'Find tutors for your target exam' },
        { path: '/counselors',    anchor: 'Get personalized exam prep guidance' },
      ] : []),
    ]
  },
  '/accommodation': {
    heading: 'Student Living Essentials',
    links: [
      { path: '/jobs',          anchor: 'Find internships in your city' },
      { path: '/papers',        anchor: 'Practice with previous year papers' },
      { path: '/exam-calendar', anchor: 'Check upcoming entrance exam dates' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/colleges',      anchor: 'Explore colleges near your stay' },
        { path: '/home-tutors',   anchor: 'Find home tutors near your PG' },
      ] : []),
    ]
  },
  '/jobs': {
    heading: 'Related Resources',
    links: [
      { path: '/papers',        anchor: 'Practice with previous year papers' },
      { path: '/exam-calendar', anchor: 'Check upcoming entrance exam dates' },
      { path: '/about',         anchor: 'About CareerPilot' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/counselors',    anchor: 'Get career guidance from experienced counselors' },
        { path: '/colleges',      anchor: 'Explore colleges for skill upgrades' },
      ] : []),
    ]
  },
  '/about': {
    heading: 'Explore CareerPilot',
    links: [
      { path: '/contact',       anchor: 'Contact CareerPilot' },
      { path: '/papers',        anchor: 'Download previous year question papers' },
      { path: '/jobs',          anchor: 'Explore student internships and jobs' },
      { path: '/exam-calendar', anchor: 'Check upcoming entrance exam dates' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/counselors',    anchor: 'Book a career counseling session' },
        { path: '/colleges',      anchor: 'Find and compare colleges' },
      ] : []),
    ]
  },
  '/contact': {
    heading: 'Explore CareerPilot',
    links: [
      { path: '/about',         anchor: 'About CareerPilot' },
      { path: '/papers',        anchor: 'Download previous year question papers' },
      { path: '/jobs',          anchor: 'Explore student internships and jobs' },
      { path: '/exam-calendar', anchor: 'Check upcoming entrance exam dates' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/counselors',    anchor: 'Book a career counseling session' },
        { path: '/colleges',      anchor: 'Find and compare colleges' },
      ] : []),
    ]
  },
  '/counselors': {
    heading: 'Build Your Career Strategy',
    links: [
      { path: '/exam-calendar', anchor: 'Plan around upcoming exam dates' },
      { path: '/papers',        anchor: 'Practice with previous year papers' },
      { path: '/jobs',          anchor: 'Track job and internship opportunities' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/assessment',    anchor: 'Start with a psychometric assessment' },
        { path: '/colleges',      anchor: 'Explore college admission pathways' },
      ] : []),
    ]
  },
  '/coaching': {
    heading: 'Related Resources',
    links: [
      { path: '/exam-calendar', anchor: 'Check exam dates for your target exam' },
      { path: '/papers',        anchor: 'Download papers for exam practice' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/teachers',      anchor: 'Find individual subject tutors' },
        { path: '/counselors',    anchor: 'Get personalised career guidance' },
      ] : []),
    ]
  },
  '/study-planner': {
    heading: 'Stay Exam Ready',
    links: [
      { path: '/exam-calendar', anchor: 'Sync your plan with exam dates' },
      { path: '/papers',        anchor: 'Practice with previous year papers' },
      { path: '/jobs',          anchor: 'Explore student internships and jobs' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/teachers',      anchor: 'Work with expert tutors' },
        { path: '/counselors',    anchor: 'Get expert exam strategy advice' },
      ] : []),
    ]
  },
  '/roommates': {
    heading: 'Plan Your Student Move',
    links: [
      { path: '/jobs',          anchor: 'Explore internships while relocating' },
      { path: '/papers',        anchor: 'Practice with previous year papers' },
      { path: '/exam-calendar', anchor: 'Check upcoming exam dates' },
      ...(SHOW_EMPTY_NAV ? [
        { path: '/accommodation', anchor: 'Search PG and hostel options' },
        { path: '/colleges',      anchor: 'Find colleges in your target city' },
      ] : []),
    ]
  },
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
    <section className="border-t dark:border-gray-700 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{config.heading}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {config.links.map((link) => (
            <Link
              key={[pageKey, link.path, link.anchor].join('-')}
              to={link.path === '/home' ? '/' : link.path}
              className="text-sm text-primary-700 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 dark:text-primary-200 dark:hover:text-primary-300 transition-colors"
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
