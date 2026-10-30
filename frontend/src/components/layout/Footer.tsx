import React from 'react';
import { SITE_CONFIG } from '../../config/siteConfig';
import { Link } from 'react-router-dom';
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
  Mail,
  Phone,
  MapPin,
  Heart,
  ArrowUp,
  MessageSquarePlus,
  Smartphone,
  Download,
  Zap,
  Shield,
  Wifi,
} from 'lucide-react';


const Footer: React.FC = () => {
  const SHOW_EMPTY_NAV = import.meta.env.VITE_SHOW_EMPTY_NAV === 'true';

  const isDeadOrEmptyFooterPath = (path: string) => {
    if (SHOW_EMPTY_NAV) return false;
    if (path.startsWith('/colleges')) return true;
    if (['/teachers', '/counselors', '/roadmaps', '/faq', '/home-tutors', '/coaching', '/paper-requests', '/feedback', '/accommodation'].includes(path)) return true;
    return false;
  };

  const showGuidesHub = true;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const footerLinks = {
    careerTools: [
      { name: 'Home', path: '/' },
      { name: 'AI Career Guide', path: '/ai-chat' },
      { name: 'Psychometric Assessment', path: '/assessment' },
      { name: 'Study Planner', path: '/study-planner' },
      { name: 'Counselor Connect', path: '/counselors' },
    ],
    discover: [
      { name: 'College Finder', path: '/colleges' },
      { name: 'Teacher Directory', path: '/teachers' },
      { name: 'Home Tuition Finder', path: '/home-tutors' },
      { name: 'Previous Year Papers', path: '/papers' },
      { name: 'Jobs & Internships', path: '/jobs' },
    ],
    studentLiving: [
      { name: 'FindPG', path: '/accommodation' },
      { name: 'RentMate', path: '/rentmate/discover' },
      { name: 'PG in Delhi for Students', path: '/accommodation' },
      { name: 'PG in Bangalore for Students', path: '/accommodation' },
      { name: 'Hostels Near Colleges', path: '/hostels' },
    ],
    companySupport: [
      { name: 'About CareerPilot', path: '/about' },
      { name: 'Contact Support', path: '/contact' },
      { name: 'Student Reviews', path: '/feedback' },
      { name: 'Privacy Policy', path: '/privacy-policy' },
      { name: 'Terms of Service', path: '/terms' },
      { name: 'Disclaimer', path: '/disclaimer' },
      { name: 'Cookie Policy', path: '/cookie-policy' },
      { name: 'Copyright & DMCA', path: '/copyright' },
    ],
  };

  const socialLinks = [
    { icon: Facebook, href: 'https://www.facebook.com/careerpilot', label: 'Facebook' },
    { icon: Twitter, href: 'https://twitter.com/careerpilot_in', label: 'Twitter' },
    { icon: Instagram, href: 'https://www.instagram.com/careerpilot_in', label: 'Instagram' },
    { icon: Linkedin, href: 'https://www.linkedin.com/in/mantu-kumar2004/', label: 'LinkedIn' },
    
  ];

  return (
    <footer className="bg-gray-900 text-gray-300 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-pattern opacity-5"></div>
      
      {/* Gradient Overlay */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 via-accent-500 to-secondary-500"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center space-x-3 mb-6">
              <img
                src="/cp-brand.png"
                alt="CareerPilot"
                className="w-14 h-14 rounded-xl"
              />
              <span className="text-2xl font-display font-bold text-white">
                CareerPilot
              </span>
            </Link>
            <p className="text-gray-400 dark:text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
              Empowering students and professionals to navigate their career journey 
              with structured guidance, personalized assessments, and AI-powered insights.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <a href={`mailto:${SITE_CONFIG.emails.primary}`} className="flex items-center gap-3 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-primary-400 transition-colors">
                <Mail className="w-5 h-5" />
                <span>{SITE_CONFIG.emails.primary}</span>
              </a>
              <a href={`tel:${SITE_CONFIG.phoneRaw}`} className="flex items-center gap-3 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-primary-400 transition-colors">
                <Phone className="w-5 h-5" />
                <span>{SITE_CONFIG.phone}</span>
              </a>
              <div className="flex items-center gap-3 text-gray-400 dark:text-gray-500 dark:text-gray-400">
                <MapPin className="w-5 h-5" />
                <span>{SITE_CONFIG.address.full}</span>
              </div>
            </div>
          </div>

          {/* Services Links */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-6">Career Tools</h3>
            <ul className="space-y-3">
              {footerLinks.careerTools.filter(link => !isDeadOrEmptyFooterPath(link.path)).map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.path}
                    className="text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-primary-400 transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-6">Discover</h3>
            <ul className="space-y-3">
              {footerLinks.discover.filter(link => !isDeadOrEmptyFooterPath(link.path)).map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.path}
                    className="text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-primary-400 transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-6">Student Living</h3>
            <ul className="space-y-3">
              {footerLinks.studentLiving.filter(link => !isDeadOrEmptyFooterPath(link.path)).map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.path}
                    className="text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-primary-400 transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-lg mb-6">Company & Support</h3>
            <ul className="space-y-3">
              {footerLinks.companySupport.filter(link => !isDeadOrEmptyFooterPath(link.path)).map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.path}
                    className="text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-primary-400 transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="/sitemap.xml"
                  className="text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-primary-400 transition-colors duration-200"
                >
                  XML Sitemap
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* ── Download App Section ── */}
        <div className="py-12 border-t border-gray-800">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10">

            {/* Left — Text & Buttons */}
            <div className="flex-1 text-center lg:text-left">
              <p className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-2">
                📱 Available as a PWA
              </p>
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-3 leading-snug">
                Take CareerPilot{' '}
                <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                  Everywhere
                </span>
              </h3>
              <p className="text-gray-400 text-sm md:text-base mb-6 max-w-md mx-auto lg:mx-0">
                Install the CareerPilot app on your phone for offline access, faster load times,
                and push notifications — no app store needed.
              </p>

              {/* Store-style buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start mb-6">
                {/* Android / PWA */}
                <a
                  href="https://careerpilot.software"
                  onClick={(e) => {
                    e.preventDefault();
                    if ('serviceWorker' in navigator) {
                      window.dispatchEvent(new Event('pwa-install-trigger'));
                    } else {
                      window.open('https://careerpilot.software', '_blank');
                    }
                  }}
                  className="flex items-center gap-3 px-5 py-3 bg-white/10 hover:bg-white/15 border border-white/20 rounded-2xl transition-all group"
                >
                  <div className="w-9 h-9 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Download className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] text-gray-400 leading-none mb-0.5">Install on</p>
                    <p className="text-sm font-semibold text-white leading-none">Android / Web</p>
                  </div>
                </a>

                {/* iOS */}
                <a
                  href="https://careerpilot.software"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-5 py-3 bg-white/10 hover:bg-white/15 border border-white/20 rounded-2xl transition-all group"
                >
                  <div className="w-9 h-9 bg-gradient-to-br from-slate-400 to-slate-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Smartphone className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] text-gray-400 leading-none mb-0.5">Add to</p>
                    <p className="text-sm font-semibold text-white leading-none">iPhone / iPad</p>
                  </div>
                </a>
              </div>

              {/* App feature pills */}
              <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                {[
                  { icon: Wifi, label: 'Works Offline' },
                  { icon: Zap,  label: 'Lightning Fast' },
                  { icon: Shield, label: 'Secure & Private' },
                ].map(f => (
                  <span
                    key={f.label}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-full text-xs text-gray-300"
                  >
                    <f.icon className="w-3.5 h-3.5 text-indigo-400" />
                    {f.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Right — Phone mockup */}
            <div className="flex-shrink-0 relative">
              <div className="relative w-52 mx-auto">
                {/* Phone frame */}
                <div className="relative bg-gray-800 border-2 border-gray-700 rounded-[2.5rem] p-3 shadow-2xl shadow-indigo-900/30">
                  {/* Notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-5 bg-gray-800 border-b-2 border-gray-700 rounded-b-2xl z-10" />
                  {/* Screen */}
                  <div className="bg-gradient-to-br from-indigo-600 via-purple-700 to-pink-600 rounded-[2rem] overflow-hidden aspect-[9/18] flex flex-col items-center justify-center gap-3 px-4 py-8">
                    <img src="/cp-brand.png" alt="CareerPilot" className="w-14 h-14 rounded-2xl shadow-lg" />
                    <div className="text-center">
                      <p className="text-white font-bold text-sm">CareerPilot</p>
                      <p className="text-white/70 text-[10px] mt-0.5">AI Career Guidance</p>
                    </div>
                    {/* Neutral badge — no fake ratings */}
                    <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1">
                      <Smartphone className="w-3 h-3 text-white" />
                      <span className="text-white text-[10px] ml-1">Works on all devices</span>
                    </div>
                    {/* Install button */}
                    <div className="w-full bg-white rounded-xl py-2 flex items-center justify-center gap-2 mt-2">
                      <Download className="w-3.5 h-3.5 text-indigo-700" />
                      <span className="text-indigo-700 text-xs font-bold">Install Free</span>
                    </div>
                  </div>
                </div>
                {/* Glow */}
                <div className="absolute inset-0 bg-indigo-600/20 rounded-[2.5rem] blur-2xl -z-10 scale-90" />
                {/* Floating badge */}
                <div className="absolute -top-3 -right-4 bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg">
                  FREE
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Social Follow Section — replaces non-functional newsletter input (2A.7) */}
        <div className="py-8 border-t dark:border-gray-700 border-gray-800">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-white font-semibold text-lg mb-2">Follow CareerPilot</h3>
              <p className="text-gray-400 text-sm">Get career tips, exam updates, and guidance on our social channels.</p>
            </div>
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow CareerPilot on ${social.label}`}
                  className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-primary-600 hover:text-white transition-all duration-300"
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t dark:border-gray-700 border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 dark:text-gray-400 text-sm flex items-center gap-1">
            © {new Date().getFullYear()} {SITE_CONFIG.entityName}. Made with 
            <Heart className="w-4 h-4 text-red-500 fill-red-500" /> 
            in India
          </p>

          {/* University Trust Badge */}
          <a
            href="https://www.lpu.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-4 py-2 bg-gray-800 border dark:border-gray-700 border-gray-700 rounded-2xl hover:border-gray-600 transition-all duration-300 group"
          >
            <img src="/images/lpu-logo.png" alt="LPU" className="w-7 h-7 rounded-full object-contain flex-shrink-0" />
            <div className="flex flex-col">
              <span className="text-[9px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider leading-none mb-0.5">Developed by students of</span>
              <span className="text-xs font-semibold text-gray-300 leading-tight group-hover:text-white transition-colors">Lovely Professional University</span>
            </div>
          </a>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                aria-label={social.label}
                className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:bg-primary-600 hover:text-white transition-all duration-300"
              >
                <social.icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Rate Us Button */}
      {SHOW_EMPTY_NAV && (
      <Link
        to="/feedback"
        className="fixed bottom-24 right-8 z-40 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 text-sm group"
        aria-label="Write a review"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 fill-white"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 whitespace-nowrap">
          Rate Us
        </span>
      </Link>
      )}

      {/* Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 w-12 h-12 bg-primary-600 text-white rounded-full shadow-lg dark:shadow-gray-900/30 hover:bg-primary-700 transition-all duration-300 flex items-center justify-center z-40 hover:-translate-y-1"
        aria-label="Scroll to top"
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </footer>
  );
};

export default Footer;


