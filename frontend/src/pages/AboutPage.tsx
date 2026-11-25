import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Target,
  Users,
  Heart,
  Award,
  BookOpen,
  Globe,
  ArrowRight,
  CheckCircle,
  CheckCircle2,
  Sparkles,
  GraduationCap,
  Compass,
  TrendingUp,
  Github,
  Linkedin,
  Mail,
  ShieldCheck,
  Layers,
  MapPin,
  Calendar,
  Code
} from 'lucide-react';
import { getSEOMetadata, useSEO } from '../seo';
import { SITE_CONFIG } from '../config/siteConfig';

const AboutPage: React.FC = () => {
  useSEO(getSEOMetadata('/about'));
  // Team data should come from API or CMS
  const team: { name: string; role: string; image: string; bio: string }[] = [];

  const values = [
    {
      icon: Heart,
      title: 'Student-First Approach',
      description: 'Every decision we make starts with one question: "How does this help our students?"'
    },
    {
      icon: Award,
      title: 'Excellence',
      description: 'We strive for excellence in everything we do, from our assessments to our counseling services.'
    },
    {
      icon: Globe,
      title: 'Accessibility',
      description: 'Quality career guidance should be accessible to every student, regardless of their background.'
    },
    {
      icon: BookOpen,
      title: 'Continuous Learning',
      description: 'We constantly update our knowledge and methods to provide the most relevant guidance.'
    }
  ];

  const milestones = [
    { year: 'Jan 2025', title: '💡 The Idea', description: 'As a B.Tech CSE student at LPU, Mantu Kumar noticed how students around him struggled to choose the right career path — and decided to build a solution from his hostel room.' },
    { year: 'Mar 2025', title: '🛠️ Development Begins', description: 'Started building CareerPilot solo — designing the UI, writing the backend, setting up the database, and integrating AI features all while managing college coursework.' },
    { year: 'Jun 2025', title: '🚀 First Launch (Beta)', description: 'Launched the first working version with core features: Teacher Listings, Career Counselor Directory, and the AI Career Guide chatbot.' },
    { year: 'Aug 2025', title: '🏠 PG & Hostel Finder', description: 'Added the Accommodation module to help students moving to new cities find PG and hostel options — a real need seen among LPU peers.' },
    { year: 'Oct 2025', title: '📚 College Finder & Assessment', description: 'Launched the College Finder and Career Assessment tools, allowing students to explore institutions and understand their own strengths scientifically.' },
    { year: '2026', title: '🌱 Growing & Improving', description: 'Continuously improving the platform based on real user feedback. Adding more features, fixing bugs, and working towards making CareerPilot the most useful career guidance platform for Indian students.' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24 md:pb-0">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-blue-800 py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        <div className="absolute top-20 right-10 w-40 h-40 bg-white dark:bg-gray-800/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 left-20 w-32 h-32 bg-blue-400/20 rounded-full blur-2xl"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800/10 backdrop-blur-sm rounded-full text-sm mb-6">
              <Sparkles className="w-4 h-4" />
              Our Story
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Empowering Students to{' '}
              <span className="block mt-2 bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                Find Their Path
              </span>
            </h1>
            <p className="text-xl text-white/80 max-w-3xl mx-auto">
              We believe every student deserves access to quality career guidance. 
              Our mission is to bridge the gap between potential and opportunity.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white dark:bg-gray-800 border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '10', label: 'National & State Exam Hubs', icon: BookOpen },
              { value: '6', label: 'Authoritative Career Roadmaps', icon: Layers },
              { value: '71,000+', label: 'Higher Education Records', icon: GraduationCap },
              { value: '100%', label: 'Free & Non-Sponsored Access', icon: ShieldCheck }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 mx-auto mb-3 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="text-3xl font-bold text-gray-800 dark:text-gray-100">{stat.value}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
          <div className="text-center mt-6">
            <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              Verified Platform Metrics · Updated November 2026
            </span>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full text-sm mb-4">
                <Target className="w-4 h-4" />
                Our Mission
              </div>
              <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6">
                Making Quality Career Guidance Accessible to All
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                In India, millions of students make career decisions without proper guidance. 
                Many end up in careers that don't match their abilities or interests, leading 
                to unfulfillment and wasted potential.
              </p>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                CareerPilot was founded to change this. We combine cutting-edge technology 
                with human mentorship and guidance to help students discover their true calling and 
                navigate their career journey with confidence.
              </p>
              <div className="space-y-3">
                {[
                  'Scientific career assessments',
                  'Personalized guidance from qualified counselors',
                  'AI-powered career matching',
                  'Affordable and accessible to all'
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-primary-500 to-blue-600 rounded-2xl p-8 text-white">
                <Compass className="w-12 h-12 mb-6" />
                <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
                <p className="text-white/80 mb-6">
                  To create a world where every student can pursue a career that 
                  aligns with their passion, abilities, and values.
                </p>
                <div className="text-xl font-semibold italic">
                  "Right career for every student"
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-secondary-500 rounded-2xl flex items-center justify-center text-white shadow-lg dark:shadow-gray-900/30">
                <TrendingUp className="w-10 h-10" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              Our Core Values
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              These principles guide everything we do at CareerPilot
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 text-center hover:shadow-lg dark:shadow-gray-900/30 transition-shadow">
                <div className="w-14 h-14 mx-auto mb-4 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center">
                  <value.icon className="w-7 h-7 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">{value.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              Our Journey
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              A real story — built by one student, for every student
            </p>
          </div>

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary-500 to-secondary-500"></div>

            {milestones.map((milestone, index) => (
              <div key={index} className={`relative flex ${index % 2 === 0 ? 'md:flex-row-reverse' : ''} gap-8 mb-8`}>
                <div className={`flex-1 ${index % 2 === 0 ? 'md:text-right' : ''}`}>
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-soft hover:shadow-lg dark:shadow-gray-900/30 transition-shadow">
                    <div className="text-primary-600 dark:text-primary-400 font-bold mb-1">{milestone.year}</div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">{milestone.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{milestone.description}</p>
                  </div>
                </div>
                <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-4 h-4 bg-primary-500 rounded-full border-4 border-white shadow"></div>
                <div className="flex-1 hidden md:block"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founder & Engineering Leadership Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full text-sm mb-4">
              <Code className="w-4 h-4" />
              Who Built CareerPilot
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              Founder & Systems Architect
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              An independent, student-first platform designed, developed, and maintained by a student builder.
            </p>
          </div>

          <div className="max-w-4xl mx-auto bg-gray-50 dark:bg-gray-900 rounded-2xl p-8 sm:p-10 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8">
              <div className="relative flex-shrink-0">
                <img
                  src="/images/founder.png"
                  alt="Mantu Kumar - Founder of CareerPilot"
                  className="w-36 h-36 rounded-2xl object-cover border-4 border-white dark:border-gray-800 shadow-md"
                  onError={(e) => {
                    // Fallback to avatar if image fails to load
                    (e.target as HTMLImageElement).src = '/logo192.png';
                  }}
                />
                <div className="absolute -bottom-2 -right-2 bg-primary-600 text-white p-1.5 rounded-lg shadow">
                  <GraduationCap className="w-4 h-4" />
                </div>
              </div>

              <div className="flex-1 text-center sm:text-left space-y-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {SITE_CONFIG.legalOwner}
                  </h3>
                  <p className="text-primary-600 dark:text-primary-400 font-medium text-sm">
                    Founder, Solo Engineer & Sole Proprietor
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-0.5">
                    B.Tech Computer Science & Engineering · Lovely Professional University (LPU), Punjab
                  </p>
                </div>

                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                  Mantu founded CareerPilot from his hostel room at Lovely Professional University after seeing classmates, juniors, and siblings grapple with aggressive education marketing, opaque admission consultants, and paywalls for basic study notes. Believing that every student in India deserves truthful, data-backed career guidance without commercial exploitation, he engineered CareerPilot as an open-access platform combining statutory data transparency with modern software.
                </p>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-2">
                  <a
                    href="https://github.com/Mantu-09"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-xs font-semibold hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                    GitHub Profile
                  </a>
                  <a
                    href="https://www.linkedin.com/in/mantu-kumar/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-200 dark:hover:bg-blue-900 transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                    LinkedIn
                  </a>
                  <a
                    href={`mailto:${SITE_CONFIG.emails.primary}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-200 dark:hover:bg-emerald-900 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Direct Email
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What's Live Today & Platform Architecture */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900 border-t border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 rounded-full text-sm mb-4">
              <Layers className="w-4 h-4" />
              Platform Architecture
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              What's Live on CareerPilot Today
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Real, working platform features accessible without fees, paywalls, or mandatory signups.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 rounded-xl flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                10 National Exam Intelligence Hubs
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Exhaustive, syllabus-verified portals for JEE Main, JEE Advanced, NEET UG, UPSC CSE, CAT, GATE, CUET UG, CLAT, BITSAT, and WBJEE with pattern breakdowns, marking schemes, and official archives.
              </p>
              <Link to="/exam-calendar" className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                Explore 2026 Exam Calendar →
              </Link>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-4">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                6 Authoritative Career Roadmaps
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                End-to-end guidance from Class 10/12 to professional practice for Software Engineering, Data Science, Medical MBBS, Civil Services IAS, Chartered Accountancy, and Corporate Law.
              </p>
              <Link to="/career-roadmaps" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Browse Career Roadmaps →
              </Link>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                Transparent College Predictor
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Unbiased admission probability estimates calibrated against 5 years of JoSAA and MCC counselling records with Bayesian shrinkage, free from commercial ranking distortion.
              </p>
              <Link to="/colleges/transparency" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
                Read Neutrality Charter →
              </Link>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                PYQs & Paper Request Board
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Official previous years examination question papers alongside a transparent community board where students can request specific shifts and subjects.
              </p>
              <Link to="/paper-requests" className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline">
                View Community Paper Requests →
              </Link>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                AI Career Guide & Planner
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Conversational career assistant helping students navigate stream dilemmas after Class 10 and assess college fit based on validated aptitude profiles.
              </p>
              <Link to="/ai-chat" className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline">
                Ask AI Career Guide →
              </Link>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="w-12 h-12 bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 rounded-xl flex items-center justify-center mb-4">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                71,000+ College Database
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Cross-referenced institutional registry linked with AISHE, NIRF, and UGC records to evaluate colleges, faculties, and government accreditations objectively.
              </p>
              <Link to="/colleges" className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline">
                Search College Finder →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Public Product Roadmap Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 rounded-full text-sm mb-4">
              <Calendar className="w-4 h-4" />
              What's Next
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              Public Roadmap & Upcoming Milestones
            </h2>
            <p className="text-base text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              Our ongoing commitment to continuous improvement, platform freshness, and student transparency.
            </p>
          </div>

          <div className="space-y-6">
            <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                  COMPLETED · Q4 2026
                </span>
                <span className="text-xs text-gray-400">Released Nov 2026</span>
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">
                Phase 5 & 6 Architecture: 10 Exam Hubs & 6 Career Roadmaps
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Shipped 16 exhaustive knowledge hubs, bidirectional internal graph linking, Schema.org BreadcrumbList validation across all public routes, and community paper request board.
              </p>
            </div>

            <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
                  IN PROGRESS · Q1 2027
                </span>
                <span className="text-xs text-gray-400">Target: Jan - Mar 2027</span>
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">
                JoSAA 2026 Round-by-Round Rank Cutoff Simulation Engine
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Dynamic opening and closing rank simulator allowing aspirants to model cutoff probability across all 6 JoSAA rounds based on category, gender, and state quota changes.
              </p>
            </div>

            <div className="p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300">
                  PLANNED · Q2 2027
                </span>
                <span className="text-xs text-gray-400">Target: Apr - Jun 2027</span>
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">
                Geo-Verified Campus Reviews & Audited Placement Metrics
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Enabling verified current university students to contribute honest feedback with geo-verification and institutional email confirmation to combat sponsored PR reviews.
              </p>
            </div>
          </div>

          <div className="text-center mt-8">
            <Link
              to="/changelog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline"
            >
              View Full Platform Changelog & Release Notes →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Join Our Mission
            </h2>
            <p className="text-xl text-white/80 mb-8">
              Whether you're a student, counselor, or partner - there's a place for you in our journey
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/assessment"
                className="btn-primary bg-white dark:bg-gray-800 text-primary-700 dark:text-primary-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 inline-flex items-center"
              >
                Take Assessment
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link
                to="/contact"
                className="btn-secondary border-white/30 text-white hover:bg-white dark:bg-gray-800/10"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Legal Entity Notice */}
      <section className="py-8 bg-gray-100 dark:bg-gray-800/60 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {SITE_CONFIG.fullEntityString}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1">
            <Link to="/methodology" className="underline hover:text-primary-600">Methodology</Link>
            <span>&bull;</span>
            <Link to="/editorial-policy" className="underline hover:text-primary-600">Editorial Policy</Link>
            <span>&bull;</span>
            <Link to="/corrections" className="underline hover:text-primary-600">Corrections Policy</Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
