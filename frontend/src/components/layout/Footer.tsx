import React from 'react';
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
  Star,
  MessageSquarePlus
} from 'lucide-react';

const Footer: React.FC = () => {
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
      { name: 'RentMate', path: '/roommates' },
      { name: 'PG in Delhi for Students', path: '/accommodation' },
      { name: 'PG in Bangalore for Students', path: '/accommodation' },
      { name: 'Hostels Near Colleges', path: '/hostels' },
    ],
    companySupport: [
      { name: 'About CareerPilot', path: '/about' },
      { name: 'Contact Support', path: '/contact' },
      { name: 'Student Reviews', path: '/feedback' },
      { name: 'Privacy Policy', path: '/privacy' },
      { name: 'Terms of Service', path: '/terms' },
    ],
  };

  const socialLinks = [
    { icon: Facebook, href: '#', label: 'Facebook' },
    { icon: Twitter, href: '#', label: 'Twitter' },
    { icon: Instagram, href: '#', label: 'Instagram' },
    { icon: Linkedin, href: 'https://www.linkedin.com/in/mantu-kumar2004/', label: 'LinkedIn' },
    { icon: Youtube, href: '#', label: 'YouTube' },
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
              with expert guidance, personalized assessments, and AI-powered insights.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <a href="mailto:mantukumar.in09@gmail.com" className="flex items-center gap-3 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-primary-400 transition-colors">
                <Mail className="w-5 h-5" />
                <span>mantukumar.in09@gmail.com</span>
              </a>
              <a href="tel:+917366832058" className="flex items-center gap-3 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-primary-400 transition-colors">
                <Phone className="w-5 h-5" />
                <span>+91 7366832058</span>
              </a>
              <div className="flex items-center gap-3 text-gray-400 dark:text-gray-500 dark:text-gray-400">
                <MapPin className="w-5 h-5" />
                <span>Near Lovely Professional University, Phagwara, Punjab 144411</span>
              </div>
            </div>
          </div>

          {/* Services Links */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-6">Career Tools</h3>
            <ul className="space-y-3">
              {footerLinks.careerTools.map((link) => (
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
              {footerLinks.discover.map((link) => (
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
              {footerLinks.studentLiving.map((link) => (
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
              {footerLinks.companySupport.map((link) => (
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

        {/* Newsletter Section */}
        <div className="py-8 border-t dark:border-gray-700 border-gray-800">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-white font-semibold text-lg mb-2">Subscribe to our newsletter</h3>
              <p className="text-gray-400 dark:text-gray-500 dark:text-gray-400 text-sm">Get career tips and updates delivered to your inbox.</p>
            </div>
            <div className="flex w-full md:w-auto gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 md:w-72 px-4 py-3 bg-gray-800 border dark:border-gray-700 border-gray-700 rounded-xl text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <button className="btn-primary whitespace-nowrap">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t dark:border-gray-700 border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 dark:text-gray-400 text-sm flex items-center gap-1">
            © {new Date().getFullYear()} CareerPilot. Made with 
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
      <Link
        to="/feedback"
        className="fixed bottom-24 right-8 z-40 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 text-sm group"
        aria-label="Write a review"
      >
        <Star className="w-4 h-4 fill-white" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 whitespace-nowrap">
          Rate Us
        </span>
      </Link>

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
