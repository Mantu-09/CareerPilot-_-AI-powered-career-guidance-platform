import { getPublishedGuides } from '../content/guides';
import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getSEOMetadata, useSEO } from '../seo';
import { usePWAInstall } from '../hooks/usePWAInstall';

const AdBanner = lazy(() => import('../components/ads/AdBanner'));
const ProfileCompletionPrompt = lazy(() => import('../components/profile/ProfileCompletionPrompt'));

const ENABLE_LISTINGS = import.meta.env.VITE_ENABLE_LISTINGS === 'true';

const HomePage: React.FC = () => {
  const publishedGuides = getPublishedGuides();
  const showGuidesHub = publishedGuides.length >= 8 || import.meta.env?.VITE_DEV_PUBLISH_ALL === 'true';
  const latestGuides = publishedGuides.slice(0, 3);

  const { isAuthenticated, user } = useAuth();
  const { canInstall, isInstalled, isIOS, install } = usePWAInstall();
  useSEO(getSEOMetadata('/'));
  const showInstallBtn = (canInstall || isIOS) && !isInstalled;
  
  const features = [
    {
      icon: GraduationCap,
      title: 'Expert Teachers',
      description: 'Connect with qualified teachers across all subjects and grades for personalized learning.',
      color: 'from-blue-500 to-blue-600',
      link: '/teachers'
    },
    {
      icon: Brain,
      title: 'Career Counselors',
      description: 'Get guidance from experienced counselors to navigate your career path confidently.',
      color: 'from-teal-500 to-teal-600',
      link: '/counselors'
    },
    {
      icon: Building2,
      title: 'College Finder',
      description: 'Explore top colleges and universities in India and worldwide. Find your perfect institution.',
      color: 'from-orange-500 to-red-500',
      link: '/colleges'
    },
    {
      icon: Calendar,
      title: 'Study Planner',
      description: 'Plan your academic journey with smart study schedules and career roadmaps.',
      color: 'from-green-500 to-emerald-600',
      link: '/study-planner'
    },
    {
      icon: Home,
      title: 'PG & Hostel Finder',
      description: 'Find verified PG accommodations and hostels near your college or workplace across India.',
      color: 'from-rose-500 to-pink-600',
      link: '/accommodation'
    },
    {
      icon: Target,
      title: 'Career Assessment',
      description: 'Discover your strengths, interests, and ideal career paths with our comprehensive tests.',
      color: 'from-purple-500 to-purple-600',
      link: '/assessment'
    },
    {
      icon: MessageCircle,
      title: 'AI Career Guide',
      description: 'Get instant answers to your career questions with our intelligent chatbot assistant.',
      color: 'from-pink-500 to-pink-600',
      link: '/ai-chat'
    },
  ];

  const stats = [
    { value: 'AI-Powered', label: 'Career Roadmaps', icon: Users },
    { value: 'Verified', label: 'Expert Mentors', icon: Award },
    { value: 'Free', label: 'Study Resources', icon: TrendingUp },
    { value: 'Interactive', label: 'Community', icon: Star },
  ];

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'B.Tech Student, IIT Delhi',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya&backgroundColor=b6e3f4',
      quote: 'CareerPilot helped me find the perfect career counselor who guided me through my GATE preparation. The AI roadmap feature saved me months of confusion. Highly recommend to every engineering student!',
    },
    {
      name: 'Rahul Verma',
      role: 'MBA Aspirant, Pune',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rahul&backgroundColor=ffd5dc',
      quote: 'The psychometric assessment completely changed how I thought about my career. I discovered I\'m suited for management consulting — something I\'d never considered. The counselors here are world-class.',
    },
    {
      name: 'Anjali Singh',
      role: 'NEET Aspirant, Jaipur',
      image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=anjali&backgroundColor=c0aede',
      quote: 'Found my home tutor through CareerPilot and my Biology scores improved from 65% to 89% in just 3 months. The PG finder also helped me settle into Jaipur stress-free. Best platform for students!',
    },
  ];


  const benefits = [
    'Personalized career guidance',
    'Verified expert mentors',
    'AI-powered recommendations',
    'Flexible scheduling',
    'Affordable pricing',
    'Progress tracking',
  ];

  return (
    <div className="overflow-hidden">
      {/* Sticky Top Ad Banner */}
      <Suspense fallback={<div className="ad-sticky-placeholder" />}><AdBanner variant="sticky" showClose={true} /></Suspense>

      {/* Profile Completion Prompt for logged-in users with incomplete profiles */}
      {isAuthenticated && user?.role === 'student' && (
        <Suspense fallback={null}><ProfileCompletionPrompt variant="banner" /></Suspense>
      )}

      {/* Main Ad Carousel - Top of Page */}
   <section className="bg-gradient-to-b from-slate-50 to-white dark:from-gray-900 dark:to-gray-800 pt-4 pb-0 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Suspense fallback={<div className="ad-carousel-placeholder" />}><AdBanner variant="carousel" autoPlay={true} interval={5000} /></Suspense>
          
          {/* Mini Ad Grid */}
          <div className="mt-4">
            <Suspense fallback={<div className="ad-grid-placeholder" />}><AdBanner variant="grid" showClose={false} /></Suspense>
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="relative flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse-slow"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-accent-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse-slow animation-delay-2000"></div>
          <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-secondary-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse-slow animation-delay-4000"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-16 pb-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                #1 Career Guidance Platform in India
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
                Navigate Your
                <span className="block gradient-text">Career Journey</span>
                With Confidence
              </h1>
              
              <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                Connect with expert teachers, career counselors, and discover your 
                true potential through personalized assessments and AI-powered guidance.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <Link to="/assessment" className="btn-primary flex items-center justify-center gap-2">
                  Take Free Assessment
                  <ArrowRight className="w-5 h-5" />
                </Link>
                {ENABLE_LISTINGS && <Link to="/teachers" className="btn-secondary flex items-center justify-center gap-2">
                  Find a Mentor
                </Link>}
                {/* Download App — always visible on desktop */}
                <button
                  onClick={() => { if (canInstall) install(); else window.open('https://careerpilot.software', '_blank'); }}
                  className="hidden sm:flex items-center justify-center gap-2 px-5 py-3 bg-slate-900 dark:bg-white hover:bg-slate-700 dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-semibold text-sm transition-all shadow-md hover:shadow-lg active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  {isInstalled ? 'App Installed ✓' : isIOS ? 'Add to Home Screen' : 'Download App'}
                </button>
              </div>

              {/* Download App — mobile strip (always visible on small screens) */}
              <div className="sm:hidden mb-6">
                <button
                  onClick={() => { if (canInstall) install(); else window.open('https://careerpilot.software', '_blank'); }}
                  className="w-full flex items-center gap-3 px-5 py-4 bg-slate-900 dark:bg-slate-800 rounded-2xl shadow-lg active:scale-95 transition-all group"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Smartphone className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-white font-semibold text-sm">
                      {isInstalled ? 'CareerPilot is Installed ✓' : 'Download CareerPilot App'}
                    </p>
                    <p className="text-slate-400 text-xs mt-0.5">
                      {isInstalled ? 'Open from your home screen' : isIOS ? 'Tap Share → Add to Home Screen' : 'Free • Works offline • Fast'}
                    </p>
                  </div>
                  {!isInstalled && (
                    <div className="flex-shrink-0 px-3 py-1.5 bg-indigo-600 rounded-lg">
                      <Download className="w-4 h-4 text-white" />
                    </div>
                  )}
                </button>
              </div>

              {/* Trust Badges */}
              <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Verified Experts</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>100% Free Assessment</span>
                </div>
              </div>

              {/* University Trust Badge */}
              <a                 href="https://www.lpu.in"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 relative z-30 inline-flex items-center gap-3 px-5 py-2.5 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 group"
              >
                <img src="/images/lpu-logo.png" alt="LPU" className="w-9 h-9 rounded-full object-contain flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider leading-none mb-0.5">Developed by students of</span>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 leading-tight group-hover:text-gray-900 dark:text-white dark:group-hover:text-white transition-colors">Lovely Professional University</span>
                </div>
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 opacity-70" />
              </a>
            </div>

            {/* Right Content - Hero Image/Illustration */}
            <div className="relative z-10"
            >
              <div className="relative">
                <div className="w-full h-96 lg:h-[500px] bg-gradient-to-br from-primary-500 to-accent-600 rounded-3xl shadow-2xl flex items-center justify-center overflow-hidden">
                  <div className="text-center text-white p-8">
                    <div className="w-32 h-32 mx-auto mb-6 bg-white dark:bg-gray-800/20 rounded-full flex items-center justify-center"
                    >
                      <GraduationCap className="w-16 h-16" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Your Future Starts Here</h3>
                    <p className="text-white/80">Discover • Learn • Grow</p>
                  </div>
                </div>
              </div>
              
              {/* Floating Cards */}
              <div className="absolute -top-4 -right-4 bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-4 flex items-center gap-3 z-20"
              >
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center">
                  <Star className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-semibold text-gray-800 dark:text-gray-100">4.9 Rating</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">10k+ Reviews</p>
                </div>
              </div>

              <div className="absolute -bottom-4 -left-4 bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:shadow-gray-900/40 p-4 flex items-center gap-3 z-20"
              >
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="font-semibold text-gray-800 dark:text-gray-100">500+ Mentors</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Ready to help</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" className="fill-white dark:fill-gray-900"/>
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white dark:bg-gray-800 cv-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div className="text-center"
              >
                <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 dark:bg-primary-900/40 rounded-2xl flex items-center justify-center">
                  <stat.icon className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</div>
                <div className="text-gray-500 dark:text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900 cv-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div>
              <h2 className="section-heading">Everything You Need to Succeed</h2>
              <p className="section-subheading">
                Comprehensive tools and resources to guide your educational and career journey
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div>
                <Link to={feature.link} className="card-hover group h-full block">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-3 group-hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    {feature.description}
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-primary-600 dark:text-primary-400 font-medium md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    Learn More <ArrowRight className="w-4 h-4" />
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Ad Section */}
      <section className="py-8 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Suspense fallback={null}><AdBanner variant="featured" showClose={true} /></Suspense>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white dark:bg-gray-800 cv-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div>
              <h2 className="section-heading">How CareerPilot Works</h2>
              <p className="section-subheading">
                Three simple steps to start your journey towards career success
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connection Line */}
            <div className="hidden md:block absolute top-8 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-primary-200 via-primary-400 to-primary-200"></div>

            {[
              { step: 1, title: 'Take Assessment', description: 'Complete our comprehensive career assessment to understand your strengths and interests', icon: BookOpen },
              { step: 2, title: 'Get Matched', description: 'We match you with the perfect mentors and resources based on your profile', icon: HeartHandshake },
              { step: 3, title: 'Achieve Goals', description: 'Work with experts and use our tools to achieve your career aspirations', icon: Target },
            ].map((item, index) => (
              <div className="relative text-center"
              >
                <div className="w-16 h-16 mx-auto mb-6 bg-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold relative z-10 shadow-lg dark:shadow-gray-900/30">
                  {item.step}
                </div>
                <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 dark:bg-primary-900/40 rounded-2xl flex items-center justify-center">
                  <item.icon className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-3">{item.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-br from-primary-600 cv-auto to-accent-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">What Our Users Say</h2>
              <p className="text-xl text-white/80">Real stories from students who transformed their careers</p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl dark:shadow-gray-900/40"
              >
                <div className="flex items-center gap-4 mb-6">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-14 h-14 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-800 dark:text-gray-100">{testimonial.name}</h4>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 dark:text-gray-300 italic">"{testimonial.quote}"</p>
              </div>
            ))}
          </div>

          {/* Write a Review CTA */}
          <div className="text-center mt-12">
            <p className="text-white/80 text-lg mb-5">Experienced CareerPilot? We'd love to hear from you!</p>
            <Link
              to="/feedback"
              className="inline-flex items-center gap-3 px-8 py-4 bg-white text-primary-700 font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 text-lg"
            >
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              Write a Review
            </Link>
            <p className="text-white/60 text-sm mt-3">Help other students by sharing your experience</p>
          </div>

        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white dark:bg-gray-800 cv-auto">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
              Join thousands of students who have discovered their career path with CareerPilot
            </p>
            
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {benefits.map((benefit) => (
                <div key={benefit} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="btn-primary text-lg px-8 py-4">
                Get Started Free
              </Link>
              <Link to="/about" className="btn-secondary text-lg px-8 py-4">
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Founder Section */}
      <section className="py-20 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Meet The Founder</h2>
              <p className="text-xl text-white/70">The vision behind CareerPilot</p>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="group perspective-1000"
            >
              {/* Flip Card Container */}
              <div className="relative w-72 sm:w-80 h-[420px] transition-transform duration-700 transform-style-preserve-3d group-hover:rotate-y-180 group-active:rotate-y-180">
                {/* Front Side - Photo */}
                <div className="absolute inset-0 backface-hidden">
                  <div className="w-full h-full rounded-3xl overflow-hidden shadow-2xl border-4 border-white/10">
                    <img
                      src="/images/founder.png"
                      alt="Founder & CEO"
                      className="w-full h-full object-contain bg-slate-900"
                    />
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                    {/* Name Badge */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <p className="text-sm font-medium text-purple-300 mb-1">Founder & CEO</p>
                      <h3 className="text-2xl font-bold">Mantu Kumar</h3>
                      <p className="text-white/70 text-sm mt-1"><span className="hidden sm:inline">Hover</span><span className="sm:hidden">Tap</span> to know more →</p>
                    </div>
                  </div>
                </div>

                {/* Back Side - Details */}
                <div className="absolute inset-0 backface-hidden rotate-y-180">
                  <div className="w-full h-full rounded-3xl bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 p-8 shadow-2xl border-4 border-white/10 flex flex-col justify-center">
                    {/* Profile Icon */}
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white dark:bg-gray-800/20 backdrop-blur-sm flex items-center justify-center">
                      <GraduationCap className="w-10 h-10 text-white" />
                    </div>
                    
                    {/* Name & Title */}
                    <h3 className="text-2xl font-bold text-white text-center mb-1">Mantu Kumar</h3>
                    <p className="text-purple-200 text-center text-sm mb-6">Founder & Ceo</p>
                    
                    {/* Details */}
                    <div className="space-y-3 text-white/90 text-sm">
                      <div className="flex items-center gap-3 bg-white dark:bg-gray-800/10 rounded-lg px-4 py-2">
                        <GraduationCap className="w-5 h-5 text-purple-300" />
                        <span>B.Tech CSE Student</span>
                      </div>
                      <div className="flex items-center gap-3 bg-white dark:bg-gray-800/10 rounded-lg px-4 py-2">
                        <Award className="w-5 h-5 text-purple-300" />
                        <span>Lovely Professional University</span>
                      </div>
                      <div className="flex items-center gap-3 bg-white dark:bg-gray-800/10 rounded-lg px-4 py-2">
                        <Target className="w-5 h-5 text-purple-300" />
                        <span>3+ Years in EdTech</span>
                      </div>
                    </div>
                    
                    {/* Social Links */}
                    <div className="flex justify-center gap-4 mt-6">
                      <a href="https://www.linkedin.com/in/mantu-kumar2004" aria-label="LinkedIn" className="w-11 h-11 rounded-full bg-white dark:bg-gray-800/20 flex items-center justify-center hover:bg-white dark:bg-gray-800/30 active:bg-white dark:bg-gray-800/40 transition-colors">
                        <Linkedin className="w-5 h-5 text-white" />
                      </a>
                      <button onClick={() => window.open('https://twitter.com', '_blank')} aria-label="Twitter" className="w-11 h-11 rounded-full bg-white dark:bg-gray-800/20 flex items-center justify-center hover:bg-white dark:bg-gray-800/30 active:bg-white dark:bg-gray-800/40 transition-colors">
                        <Twitter className="w-5 h-5 text-white" />
                      </button>
                      <button onClick={() => window.location.href = 'mailto:mantukumar.in09@gmail.com'} aria-label="Email" className="w-11 h-11 rounded-full bg-white dark:bg-gray-800/20 flex items-center justify-center hover:bg-white dark:bg-gray-800/30 active:bg-white dark:bg-gray-800/40 transition-colors">
                        <Mail className="w-5 h-5 text-white" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Vision Quote */}
          <div className="mt-16 text-center max-w-3xl mx-auto"
          >
            <blockquote className="text-xl md:text-2xl text-white/80 italic leading-relaxed">
              "Every student deserves personalized guidance to unlock their true potential. 
              CareerPilot is my vision to democratize career counseling and make quality 
              education accessible to all."
            </blockquote>
            <p className="mt-4 text-purple-300 font-medium">Mantu Kumar Founder, CareerPilot</p>
          </div>
        </div>
      </section>

      {/* Partner Ads Section - Full Width */}
      <Suspense fallback={null}><AdBanner variant="full" showClose={true} /></Suspense>

      {showGuidesHub && latestGuides.length > 0 && (
        <section className="py-20 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Latest Career Guides</h2>
              <p className="text-lg text-gray-600 dark:text-gray-300">Expert advice to help you make informed decisions.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {latestGuides.map(guide => (
                <Link key={guide.frontmatter.slug} to={`/guides/${guide.frontmatter.slug}`} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 hover:shadow-md transition-shadow block">
                  <span className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-2 block">{guide.frontmatter.category}</span>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{guide.frontmatter.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">{guide.frontmatter.description}</p>
                  <span className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">Read Guide →</span>
                </Link>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link to="/guides" className="btn-secondary inline-flex items-center gap-2">View All Guides <ArrowRight className="w-4 h-4" /></Link>
            </div>
          </div>
        </section>
      )}

    </div>
  );
};

export default HomePage;
