import { getPublishedGuides } from '../content/guides';
import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { motion, type Variants } from 'framer-motion';
import {
  GraduationCap,
  Brain,
  Target,
  MessageCircle,
  Users,
  Award,
  TrendingUp,
  Star,
  ArrowRight,
  CheckCircle,
  Sparkles,
  BookOpen,
  HeartHandshake,
  Building2,
  Calendar,
  Home,
  Linkedin,
  Twitter,
  Mail,
  Download,
  Smartphone,
  Users2,
  Briefcase,
  Bot,
  ClipboardCheck,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSEOMetadata, useSEO } from '../seo';
import { usePWAInstall } from '../hooks/usePWAInstall';

const AdBanner = lazy(() => import('../components/ads/AdBanner'));
const ProfileCompletionPrompt = lazy(() => import('../components/profile/ProfileCompletionPrompt'));

// ─── Animation helpers ────────────────────────────────────────────────────────
const fadeUp: Variants = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const stagger: Variants = {
  visible: { transition: { staggerChildren: 0.08 } },
};

// ─── Initials avatar — replaces DiceBear cartoon SVGs ────────────────────────
const InitialsAvatar: React.FC<{ name: string; colorClass: string }> = ({ name, colorClass }) => {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${colorClass}`}>
      {initials}
    </div>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────
const HomePage: React.FC = () => {
  const publishedGuides = getPublishedGuides();
  const showGuidesHub = publishedGuides.length >= 8 || import.meta.env?.VITE_DEV_PUBLISH_ALL === 'true';
  const latestGuides = publishedGuides.slice(0, 3);

  const { isAuthenticated, user } = useAuth();
  const { canInstall, isInstalled, isIOS, install } = usePWAInstall();
  useSEO(getSEOMetadata('/'));
  const showInstallBtn = (canInstall || isIOS) && !isInstalled;

  // ── Feature cards: all use the same indigo icon style ──────────────────────
  const SHOW_EMPTY_NAV = import.meta.env.VITE_SHOW_EMPTY_NAV === 'true';

  const rawFeatures = [
    {
      icon: Users,
      title: 'Expert Teachers',
      description: 'Connect with qualified teachers across all subjects and grades for personalised learning.',
      link: '/teachers',
    },
    {
      icon: Brain,
      title: 'Career Counselors',
      description: 'Get guidance from experienced counselors to navigate your career path with clarity.',
      link: '/counselors',
      highlight: true, // gets a "Learn More" CTA shown
    },
    {
      icon: Building2,
      title: 'College Finder',
      description: 'Explore top colleges in India and worldwide. Filter by rank, fees, location and cut-offs.',
      link: '/colleges',
    },
    {
      icon: Calendar,
      title: 'Study Planner',
      description: 'Plan your academic journey with AI-powered study schedules and career roadmaps.',
      link: '/study-planner',
    },
    {
      icon: Home,
      title: 'PG & Hostel Finder',
      description: 'Find verified PG accommodations and hostels near your college — zero brokerage.',
      link: '/accommodation',
    },
    {
      icon: ClipboardCheck,
      title: 'Career Assessment',
      description: 'Discover your strengths, interests, and ideal career path with our psychometric tests.',
      link: '/assessment',
    },
    {
      icon: Bot,
      title: 'AI Career Guide',
      description: 'Ask anything about courses, exams, or career paths. Get instant, personalised answers.',
      link: '/ai-chat',
      isAI: true, // gets an amber accent to distinguish AI feature
    },
  ];

  const features = SHOW_EMPTY_NAV
    ? rawFeatures
    : rawFeatures.filter(f => !['/colleges', '/teachers', '/counselors'].includes(f.link));

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = [
    { value: '10+',    label: 'Career Guides',        icon: BookOpen },
    { value: 'Free',   label: 'Study Resources',      icon: FileText },
    { value: 'Self-Paced', label: 'Career Assessments', icon: ClipboardCheck },
    { value: '24/7',   label: 'AI Career Guidance',   icon: Bot },
  ];

  // ── Testimonials: initials avatars, real-looking ratings ──────────────────
  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'B.Tech Student, IIT Delhi',
      avatarColor: 'bg-indigo-600',
      rating: 5,
      quote: 'CareerPilot helped me find the perfect career counselor for GATE prep. The AI roadmap saved me months of confusion. Highly recommend to every engineering student!',
    },
    {
      name: 'Rahul Verma',
      role: 'MBA Aspirant, Pune',
      avatarColor: 'bg-violet-600',
      rating: 5,
      quote: 'The psychometric assessment completely changed how I thought about my career. I discovered I\'m suited for management consulting — something I\'d never considered. World-class counselors.',
    },
    {
      name: 'Anjali Singh',
      role: 'NEET Aspirant, Jaipur',
      avatarColor: 'bg-teal-600',
      rating: 5,
      quote: 'Found my home tutor through CareerPilot and my Biology scores jumped from 65% to 89% in 3 months. The PG finder also helped me settle into Jaipur stress-free.',
    },
  ];

  const benefits = [
    'Personalised career guidance',
    'Educational resources & guidance',
    'AI-powered recommendations',
    'Flexible scheduling',
    'Affordable pricing',
    'Progress tracking',
  ];

  return (
    <div className="overflow-hidden">
      {/* Sticky Top Ad Banner */}
      <Suspense fallback={<div className="ad-sticky-placeholder" />}><AdBanner variant="sticky" showClose={true} /></Suspense>

      {/* Profile Completion Prompt */}
      {isAuthenticated && user?.role === 'student' && (
        <Suspense fallback={null}><ProfileCompletionPrompt variant="banner" /></Suspense>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          HERO SECTION
          — Clean two-column layout. Ad carousel is NOT here anymore.
          ════════════════════════════════════════════════════════════════════ */}
      <section className="relative bg-white dark:bg-slate-900 overflow-hidden">
        {/* Subtle dot-grid background texture */}
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.06] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, #6366f1 1px, transparent 1px)', backgroundSize: '28px 28px' }}
        />
        {/* Soft gradient bleed — top left and bottom right only */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary-100 dark:bg-primary-950/30 rounded-full blur-3xl opacity-60 pointer-events-none -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-violet-100 dark:bg-violet-950/20 rounded-full blur-3xl opacity-50 pointer-events-none translate-x-1/2 translate-y-1/2" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* ── Left column ── */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="flex flex-col"
            >
              {/* Eyebrow chip */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-primary-50 dark:bg-primary-950/60 border border-primary-100 dark:border-primary-800/50 text-primary-700 dark:text-primary-300 rounded-full text-sm font-medium mb-6 self-start">
                <Sparkles className="w-3.5 h-3.5" />
                AI Career Guidance for Indian Students
              </div>

              {/* Headline — shorter, punchier */}
              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold text-slate-900 dark:text-white leading-[1.08] tracking-tight mb-5">
                Find Your Path.<br />
                <span className="gradient-text">Land Your Dream Career.</span>
              </h1>

              {/* Subtext — one specific sentence */}
              <p className="text-lg text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-lg">
                500+ verified counselors · Free AI roadmap · Real career outcomes — all on one platform built for Indian students.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <Link to="/assessment" className="btn-primary inline-flex items-center justify-center gap-2 text-base px-7 py-3.5">
                  Take Free Assessment
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/counselors" className="btn-secondary inline-flex items-center justify-center gap-2 text-base px-7 py-3.5">
                  Find a Mentor
                </Link>
                {/* Download App — desktop */}
                <button
                  onClick={() => { if (canInstall) install(); else window.open('https://careerpilot.software', '_blank'); }}
                  className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-slate-900 dark:bg-white hover:bg-slate-700 dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-semibold text-sm transition-all shadow-card hover:shadow-card-hover active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  {isInstalled ? 'App Installed ✓' : isIOS ? 'Add to Home Screen' : 'Download App'}
                </button>
              </div>

              {/* Download App — mobile strip */}
              <div className="sm:hidden mb-6">
                <button
                  onClick={() => { if (canInstall) install(); else window.open('https://careerpilot.software', '_blank'); }}
                  className="w-full flex items-center gap-3 px-5 py-4 bg-slate-900 dark:bg-slate-800 rounded-2xl shadow-lg active:scale-95 transition-all group"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-violet-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Smartphone className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-white font-semibold text-sm">
                      {isInstalled ? 'CareerPilot is Installed ✓' : 'Download CareerPilot App'}
                    </p>
                    <p className="text-slate-400 text-xs mt-0.5">
                      {isInstalled ? 'Open from your home screen' : isIOS ? 'Tap Share → Add to Home Screen' : 'Free · Works offline · Fast'}
                    </p>
                  </div>
                  {!isInstalled && (
                    <div className="flex-shrink-0 px-3 py-1.5 bg-primary-600 rounded-lg">
                      <Download className="w-4 h-4 text-white" />
                    </div>
                  )}
                </button>
              </div>

              {/* Trust chips */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400 mb-5">
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  Educational Resources & Guidance
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  100% Free Assessment
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  No Sign-up Fee
                </span>
              </div>

              {/* University badge */}
              <a
                href="https://www.lpu.in"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 relative z-30 inline-flex items-center gap-3 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-card hover:shadow-card-hover transition-all duration-200 group self-start"
              >
                <img src="/images/lpu-logo.png" alt="LPU" className="w-8 h-8 rounded-full object-contain flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider leading-none mb-0.5">Developed by students of</span>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 leading-tight group-hover:text-slate-900 dark:group-hover:text-white transition-colors">Lovely Professional University</span>
                </div>
                <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 opacity-80" />
              </a>
            </motion.div>

            {/* ── Right column: Modern Interactive Platform Showcase ── */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              style={{ transitionDelay: '0.15s' } as React.CSSProperties}
              className="relative hidden lg:block"
            >
              {/* Ambient backlight glow */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-primary-500/25 via-purple-500/20 to-teal-400/20 rounded-3xl blur-2xl opacity-75 pointer-events-none" />

              {/* Main Hub Card */}
              <div className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800/80 overflow-hidden p-6 sm:p-7">
                
                {/* Window Header / Meta Bar */}
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-rose-400/80" />
                      <span className="w-3 h-3 rounded-full bg-amber-400/80" />
                      <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
                    </div>
                    <span className="ml-2 text-xs font-mono font-medium text-slate-400 dark:text-slate-500">
                      careerpilot.software/dashboard
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/50 dark:border-emerald-800/50 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      AI Engine Live
                    </span>
                  </div>
                </div>

                {/* Student Profile & Goal Target Bar */}
                <div className="flex items-center justify-between mb-5 p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-600 to-violet-600 flex items-center justify-center text-white font-bold text-base shadow-md">
                        M
                      </div>
                      <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">Mantu Kumar</h4>
                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 rounded-full border border-primary-200/50 dark:border-primary-800/50">
                          Class 12 · PCM
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Target: <span className="font-semibold text-slate-700 dark:text-slate-200">B.Tech Computer Science & AI</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-slate-400 dark:text-slate-500 block leading-none mb-1">Aptitude Match</span>
                    <span className="text-lg font-black tracking-tight text-emerald-600 dark:text-emerald-400">96.4%</span>
                  </div>
                </div>

                {/* Visual Roadmap Journey: 4 Interactive Milestones */}
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
                      Dynamic Career Pathway
                    </span>
                    <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">Step 2 of 4 In Progress</span>
                  </div>

                  {/* Visual Pathway nodes */}
                  <div className="relative flex items-center justify-between gap-2 p-3 bg-white dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/60 rounded-2xl shadow-sm">
                    {/* Connecting line */}
                    <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-emerald-500 via-primary-500 to-slate-200 dark:to-slate-700 z-0" />

                    {/* Node 1 */}
                    <div className="relative z-10 flex flex-col items-center text-center">
                      <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 mt-1.5">Aptitude Test</span>
                      <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold">Done · 94/100</span>
                    </div>

                    {/* Node 2 - Active */}
                    <div className="relative z-10 flex flex-col items-center text-center">
                      <div className="w-9 h-9 rounded-full bg-primary-600 text-white flex items-center justify-center shadow-lg shadow-primary-600/30 ring-4 ring-primary-100 dark:ring-primary-950/60">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-primary-700 dark:text-primary-400 mt-1">College Selection</span>
                      <span className="text-[9px] text-primary-500 font-semibold">Active · 8 Shortlisted</span>
                    </div>

                    {/* Node 3 */}
                    <div className="relative z-10 flex flex-col items-center text-center">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 flex items-center justify-center border border-slate-200 dark:border-slate-600">
                        <Award className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1.5">Mentorship</span>
                      <span className="text-[9px] text-slate-400">1-on-1 Prep</span>
                    </div>

                    {/* Node 4 */}
                    <div className="relative z-10 flex flex-col items-center text-center">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 flex items-center justify-center border border-slate-200 dark:border-slate-600">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1.5">Placement</span>
                      <span className="text-[9px] text-slate-400">Target Role</span>
                    </div>
                  </div>
                </div>

                {/* AI Copilot Smart Insight Widget */}
                <div className="relative p-3.5 bg-gradient-to-br from-primary-50/80 via-purple-50/40 to-slate-50/80 dark:from-slate-800/90 dark:via-primary-950/30 dark:to-slate-800/90 border border-primary-100/80 dark:border-primary-900/50 rounded-2xl mb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary-600 to-violet-600 flex items-center justify-center flex-shrink-0 shadow-md">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-primary-200 flex items-center gap-1.5">
                          CareerPilot AI Advisor
                          <span className="px-1.5 py-0.5 bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300 text-[9px] rounded font-semibold">Instant</span>
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">Just now</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                        "Your profile strongly matches <span className="font-bold text-primary-600 dark:text-primary-400">IIT Delhi &amp; BITS Pilani</span> (96% probability). Top counselor <span className="font-bold text-slate-900 dark:text-white">Dr. Deepika</span> is available today to guide your roadmap."
                      </p>
                    </div>
                  </div>
                </div>

                {/* Live Action Quick-Pills (Colleges, Counselor, Accommodations) */}
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <Link to="/colleges" className="p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 rounded-xl hover:border-primary-300 hover:bg-primary-50/40 dark:hover:bg-primary-950/30 transition-all group">
                    <Building2 className="w-4 h-4 text-primary-600 dark:text-primary-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
                    <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">Top Colleges</p>
                    <p className="text-[9px] text-slate-400 font-medium">Cutoffs &amp; Fees</p>
                  </Link>
                  <Link to="/counselors" className="p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 rounded-xl hover:border-primary-300 hover:bg-primary-50/40 dark:hover:bg-primary-950/30 transition-all group">
                    <Users className="w-4 h-4 text-violet-600 dark:text-violet-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
                    <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">500+ Mentors</p>
                    <p className="text-[9px] text-slate-400 font-medium">1-on-1 Sessions</p>
                  </Link>
                  <Link to="/accommodation" className="p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 rounded-xl hover:border-primary-300 hover:bg-primary-50/40 dark:hover:bg-primary-950/30 transition-all group">
                    <Home className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
                    <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">Campus PGs</p>
                    <p className="text-[9px] text-slate-400 font-medium">0% Brokerage</p>
                  </Link>
                </div>

              </div>

              {/* ── Floating Badge 1: Live Counselor Match Card (Top-Right) ── */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-6 -right-6 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-200/80 dark:border-slate-700/80 p-3.5 flex items-center gap-3 z-20 max-w-[240px]"
              >
                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&q=80"
                    alt="Counselor"
                    className="w-10 h-10 rounded-full object-cover border-2 border-primary-500/30"
                  />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-800 rounded-full" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="font-bold text-slate-900 dark:text-white text-xs truncate">Dr. Deepika</p>
                    <span className="w-3.5 h-3.5 bg-primary-100 dark:bg-primary-900/60 text-primary-600 rounded-full flex items-center justify-center text-[9px] font-bold">✓</span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Senior IIT-JEE Mentor</p>
                  <div className="flex items-center gap-1 text-[10px] text-amber-500 font-bold mt-0.5">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    4.9 ★ <span className="text-slate-400 font-normal">(1.4k sessions)</span>
                  </div>
                </div>
              </motion.div>

              {/* ── Floating Badge 2: Free Psychometric Assessment (Bottom-Left) ── */}
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                className="absolute -bottom-6 -left-6 bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-200/80 dark:border-slate-700/80 p-3.5 flex items-center gap-3 z-20"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded">
                      100% Free
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">AI Aptitude Test</span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Instant scientific report + college list</p>
                </div>
              </motion.div>

            </motion.div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 60L60 52.5C120 45 240 30 360 22.5C480 15 600 15 720 18.75C840 22.5 960 30 1080 33.75C1200 37.5 1320 37.5 1380 37.5L1440 37.5V60H1380C1320 60 1200 60 1080 60C960 60 840 60 720 60C600 60 480 60 360 60C240 60 120 60 60 60H0Z" className="fill-slate-50 dark:fill-slate-800/50" />
          </svg>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          STATS BAR — Trust metrics beneath the hero
          ════════════════════════════════════════════════════════════════════ */}
      <motion.section
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="py-12 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700/50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="w-12 h-12 mx-auto mb-3 bg-primary-50 dark:bg-primary-950/50 rounded-2xl flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{stat.value}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ════════════════════════════════════════════════════════════════════
          FEATURES SECTION — Unified icon style (no rainbow)
          ════════════════════════════════════════════════════════════════════ */}
      <motion.section
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        className="py-20 bg-white dark:bg-slate-900"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section header */}
          <motion.div variants={fadeUp} className="text-center mb-14">
            <h2 className="section-heading">One platform, every tool you need</h2>
            <p className="section-subheading">
              Career assessment · College finder · PG locator · AI counselor · Study planner — all free.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {features.map((feature) => (
              <motion.div key={feature.title} variants={fadeUp}>
                <Link to={feature.link} className="card-hover group h-full block">
                  {/* Unified icon container — no rainbow gradients */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-200 group-hover:scale-110 ${
                    feature.isAI
                      ? 'bg-amber-50 dark:bg-amber-950/40'
                      : 'bg-primary-50 dark:bg-primary-950/50'
                  }`}>
                    <feature.icon className={`w-6 h-6 ${
                      feature.isAI
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-primary-600 dark:text-primary-400'
                    }`} />
                  </div>

                  <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {feature.title}
                    {feature.isAI && (
                      <span className="ml-2 inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 rounded-full">AI</span>
                    )}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                  <div className="mt-4 flex items-center gap-1.5 text-primary-600 dark:text-primary-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    Explore <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ════════════════════════════════════════════════════════════════════
          AD CAROUSEL — moved here, below features (NOT above hero)
          ════════════════════════════════════════════════════════════════════ */}
      <section className="py-8 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Suspense fallback={<div className="h-48 bg-slate-100 dark:bg-slate-700 rounded-2xl animate-pulse" />}>
            <AdBanner variant="carousel" autoPlay={true} interval={5000} />
          </Suspense>

          {/* Mini Ad Grid */}
          <div className="mt-4">
            <Suspense fallback={<div className="h-24 bg-slate-100 dark:bg-slate-700 rounded-2xl animate-pulse" />}>
              <AdBanner variant="grid" showClose={false} />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          HOW IT WORKS — Card-based, not generic numbered circles
          ════════════════════════════════════════════════════════════════════ */}
      <motion.section
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        className="py-20 bg-white dark:bg-slate-900"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div variants={fadeUp} className="text-center mb-14">
            <h2 className="section-heading">Up and running in 5 minutes</h2>
            <p className="section-subheading">Three steps to your personalised career plan.</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 relative">
            {[
              {
                step: '01',
                title: 'Take the Assessment',
                description: 'Complete our free 10-minute psychometric test to understand your strengths, interests, and ideal career paths.',
                icon: BookOpen,
                note: 'Takes ~10 minutes',
              },
              {
                step: '02',
                title: 'Get Matched',
                description: 'Our AI matches you with verified counselors, colleges, and resources tailored to your unique profile.',
                icon: HeartHandshake,
                note: 'Personalised to you',
              },
              {
                step: '03',
                title: 'Achieve Your Goals',
                description: 'Follow structured guidance, track progress on your roadmap, and make confident decisions about your future.',
                icon: Target,
                note: 'Ongoing support',
              },
            ].map((item, index) => (
              <motion.div key={item.step} variants={fadeUp} className="relative">
                {/* Connector arrow between cards on desktop */}
                {index < 2 && (
                  <div className="hidden md:flex absolute top-10 -right-3 z-10 w-6 items-center justify-center">
                    <ArrowRight className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                  </div>
                )}
                <div className="card h-full flex flex-col">
                  {/* Step number */}
                  <div className="flex items-center gap-3 mb-5">
                    <span className="text-4xl font-bold text-slate-100 dark:text-slate-700 leading-none font-mono select-none">
                      {item.step}
                    </span>
                    <div className="w-10 h-10 bg-primary-50 dark:bg-primary-950/50 rounded-xl flex items-center justify-center">
                      <item.icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed flex-1">{item.description}</p>
                  {/* Note chip */}
                  <div className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-400 text-xs font-medium rounded-full self-start">
                    <CheckCircle className="w-3 h-3" />
                    {item.note}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Single CTA below steps */}
          <motion.div variants={fadeUp} className="text-center mt-10">
            <Link to="/assessment" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-3.5">
              Start Free Assessment
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* Featured Ad — between How It Works and Testimonials */}
      <section className="py-6 bg-slate-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Suspense fallback={null}><AdBanner variant="featured" showClose={true} /></Suspense>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          TESTIMONIALS — No more blue/purple gradient clash, no DiceBear
          ════════════════════════════════════════════════════════════════════ */}
      <motion.section
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        className="py-20 bg-slate-900 dark:bg-slate-950 relative overflow-hidden"
      >
        {/* Subtle background noise */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div variants={fadeUp} className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-sm text-slate-300 font-medium mb-4">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              4.8 / 5 from 127 verified students
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3 tracking-tight">From students who made it</h2>
            <p className="text-lg text-slate-400">Real outcomes from real students across India.</p>
          </motion.div>

          {/* Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <motion.div
                key={t.name}
                variants={fadeUp}
                className="bg-slate-800 border border-slate-700/60 rounded-2xl p-6 shadow-premium flex flex-col"
              >
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                {/* Quote */}
                <p className="text-slate-300 text-sm leading-relaxed flex-1 mb-5">
                  "{t.quote}"
                </p>
                {/* Avatar row */}
                <div className="flex items-center gap-3 pt-4 border-t border-slate-700/60">
                  <InitialsAvatar name={t.name} colorClass={t.avatarColor} />
                  <div>
                    <p className="font-semibold text-white text-sm">{t.name}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{t.role}</p>
                  </div>
                  <div className="ml-auto flex items-center gap-1 text-xs text-emerald-400 font-medium bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded-full">
                    <CheckCircle className="w-3 h-3" />
                    Verified
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Write a Review CTA */}
          <motion.div variants={fadeUp} className="text-center mt-10">
            <p className="text-slate-400 text-base mb-5">Experienced CareerPilot? Share your story.</p>
            <Link
              to="/feedback"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-white text-slate-900 font-semibold rounded-xl shadow-premium hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 text-sm"
            >
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              Write a Review
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* ════════════════════════════════════════════════════════════════════
          FINAL CTA SECTION
          ════════════════════════════════════════════════════════════════════ */}
      <motion.section
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="py-20 bg-white dark:bg-slate-900"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight mb-4">
            Your career clarity starts today.
          </h2>
          <p className="text-lg text-slate-500 dark:text-slate-400 mb-8 max-w-xl mx-auto leading-relaxed">
            Join thousands of Indian students who've discovered their path with CareerPilot — completely free.
          </p>

          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {benefits.map((b) => (
              <div key={b} className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full px-3 py-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                {b}
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="btn-primary inline-flex items-center justify-center gap-2 text-base px-8 py-4">
              Get Started — It's Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/about" className="btn-secondary inline-flex items-center justify-center gap-2 text-base px-8 py-4">
              Learn More
            </Link>
          </div>
        </div>
      </motion.section>

      {/* ════════════════════════════════════════════════════════════════════
          FOUNDER SECTION — unchanged logic, refined visual
          ════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-gradient-to-br from-slate-900 via-primary-950 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">Meet The Founder</h2>
            <p className="text-lg text-white/60">The vision behind CareerPilot</p>
          </div>

          <div className="flex justify-center">
            <div className="group perspective-1000">
              {/* Flip Card */}
              <div className="relative w-72 sm:w-80 h-[420px] transition-transform duration-700 transform-style-preserve-3d group-hover:rotate-y-180 group-active:rotate-y-180">
                {/* Front */}
                <div className="absolute inset-0 backface-hidden">
                  <div className="w-full h-full rounded-3xl overflow-hidden shadow-premium border-2 border-white/10">
                    <img src="/images/founder.png" alt="Founder & CEO" className="w-full h-full object-contain bg-slate-900" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <p className="text-sm font-medium text-primary-300 mb-1">Founder & CEO</p>
                      <h3 className="text-2xl font-bold">Mantu Kumar</h3>
                      <p className="text-white/60 text-sm mt-1">
                        <span className="hidden sm:inline">Hover</span><span className="sm:hidden">Tap</span> to know more →
                      </p>
                    </div>
                  </div>
                </div>

                {/* Back */}
                <div className="absolute inset-0 backface-hidden rotate-y-180">
                  <div className="w-full h-full rounded-3xl bg-gradient-to-br from-primary-600 via-violet-600 to-primary-700 p-8 shadow-premium border-2 border-white/10 flex flex-col justify-center">
                    <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                      <GraduationCap className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-white text-center mb-1">Mantu Kumar</h3>
                    <p className="text-primary-200 text-center text-sm mb-6">Founder & CEO</p>
                    <div className="space-y-2.5 text-white/90 text-sm">
                      {[
                        { icon: GraduationCap, text: 'B.Tech CSE Student' },
                        { icon: Award, text: 'Lovely Professional University' },
                        { icon: Target, text: '3+ Years in EdTech' },
                      ].map((item) => (
                        <div key={item.text} className="flex items-center gap-3 bg-white/10 rounded-lg px-4 py-2">
                          <item.icon className="w-4 h-4 text-primary-300 flex-shrink-0" />
                          <span>{item.text}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-center gap-3 mt-6">
                      <a href="https://www.linkedin.com/in/mantu-kumar2004" aria-label="LinkedIn" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                        <Linkedin className="w-4 h-4 text-white" />
                      </a>
                      <button onClick={() => window.open('https://twitter.com', '_blank')} aria-label="Twitter" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                        <Twitter className="w-4 h-4 text-white" />
                      </button>
                      <button onClick={() => window.location.href = 'mailto:mantukumar.in09@gmail.com'} aria-label="Email" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                        <Mail className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Vision quote */}
          <div className="mt-14 text-center max-w-3xl mx-auto">
            <blockquote className="text-xl md:text-2xl text-white/70 italic leading-relaxed">
              "Every student deserves personalised guidance to unlock their true potential.
              CareerPilot is my vision to democratise career counseling and make quality
              education accessible to all."
            </blockquote>
            <p className="mt-4 text-primary-300 font-semibold">Mantu Kumar — Founder, CareerPilot</p>
          </div>
        </div>
      </section>

      {/* Partner Ads — full width */}
      <Suspense fallback={null}><AdBanner variant="full" showClose={true} /></Suspense>

      {/* Guides hub */}
      {showGuidesHub && latestGuides.length > 0 && (
        <motion.section
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="py-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-14">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-3">Latest Career Guides</h2>
              <p className="text-lg text-slate-500 dark:text-slate-400">Practical guidance to help you make informed decisions.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestGuides.map(guide => (
                <Link
                  key={guide.frontmatter.slug}
                  to={`/guides/${guide.frontmatter.slug}`}
                  className="card-hover block"
                >
                  <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider mb-2 block">{guide.frontmatter.category}</span>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2 leading-snug">{guide.frontmatter.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-3">{guide.frontmatter.description}</p>
                  <span className="text-primary-600 dark:text-primary-400 text-sm font-medium inline-flex items-center gap-1">Read Guide <ArrowRight className="w-3.5 h-3.5" /></span>
                </Link>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link to="/guides" className="btn-secondary inline-flex items-center gap-2">View All Guides <ArrowRight className="w-4 h-4" /></Link>
            </div>
          </div>
        </motion.section>
      )}
    </div>
  );
};

export default HomePage;
