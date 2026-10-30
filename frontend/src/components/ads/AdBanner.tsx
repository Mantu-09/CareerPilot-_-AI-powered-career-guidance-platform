import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, ChevronLeft, ChevronRight, ExternalLink, Sparkles, 
  Zap, Gift, Percent, Clock, Star, ArrowRight
} from 'lucide-react';

// ============================================================
// AD_MODE Configuration
// Set to 'self' to promote CareerPilot's own features (startup phase)
// Set to 'external' to show third-party sponsor ads (growth phase)
// ============================================================
const AD_MODE: 'self' | 'external' = 'self';

// Ad types for different formats
interface Ad {
  id: string;
  type: 'banner' | 'featured' | 'promo' | 'video' | 'sponsored';
  title: string;
  description?: string;
  image?: string;
  videoUrl?: string;
  ctaText: string;
  ctaLink: string;
  sponsor: string;
  sponsorLogo?: string;
  bgGradient?: string;
  badge?: string;
  discount?: string;
  expiresIn?: string;
  rating?: number;
}

// ── Self-Promotion Ads (CareerPilot's own features) ──────────
const selfPromoAds: Ad[] = [
  {
    id: 's1',
    type: 'featured',
    title: 'AI Career Guide • Your Interactive Career Mentor',
    description: 'Get instant, personalized career answers powered by AI. Ask anything about courses, exams, or career paths!',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=200&fit=crop&q=75&fm=webp',
    ctaText: 'Try AI Guide',
    ctaLink: '/ai-chat',
    sponsor: 'CareerPilot',
    sponsorLogo: 'https://ui-avatars.com/api/?name=CP&background=4f46e5&color=fff&size=32',
    bgGradient: 'from-slate-900 via-indigo-950 to-slate-900',
    badge: 'NEW',
    rating: undefined
  },
  {
    id: 's2',
    type: 'featured',
    title: 'Find Qualified Teachers Near You',
    description: 'Qualified teachers across subjects. Personalized learning with qualified mentors.',
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400&h=200&fit=crop&q=75&fm=webp',
    ctaText: 'Find Teachers',
    ctaLink: '/teachers',
    sponsor: 'CareerPilot',
    sponsorLogo: 'https://ui-avatars.com/api/?name=CP&background=0f766e&color=fff&size=32',
    bgGradient: 'from-slate-900 via-slate-800 to-teal-950',
    badge: 'TRENDING',
    // rating removed
  },
  {
    id: 's3',
    type: 'sponsored',
    title: 'PG & Hostel Finder — Zero Brokerage',
    description: 'Accommodations near your campus. Browse photos, amenities & book online in minutes!',
    image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400&h=200&fit=crop&q=75&fm=webp',
    ctaText: 'Browse PGs',
    ctaLink: '/accommodation',
    sponsor: 'CareerPilot',
    sponsorLogo: 'https://ui-avatars.com/api/?name=CP&background=059669&color=fff&size=32',
    bgGradient: 'from-slate-900 via-slate-800 to-emerald-950',
    badge: 'FEATURED',
  },
  {
    id: 's4',
    type: 'promo',
    title: 'Free Self-Paced Career Assessment',
    description: 'Discover your strengths, interests & ideal career path with our AI-powered assessment test.',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=200&fit=crop&q=75&fm=webp',
    ctaText: 'Start Free Test',
    ctaLink: '/assessment',
    sponsor: 'CareerPilot',
    bgGradient: 'from-slate-900 via-slate-800 to-purple-950',
    badge: 'FREE',
    // no discount value
  },
  {
    id: 's5',
    type: 'banner',
    title: 'Explore Colleges & Universities Across India',
    description: 'Compare rankings, fees, placements & reviews. Find the perfect college for your future.',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=400&h=200&fit=crop&q=75&fm=webp',
    ctaText: 'Explore Colleges',
    ctaLink: '/colleges',
    sponsor: 'CareerPilot',
    sponsorLogo: 'https://ui-avatars.com/api/?name=CP&background=d97706&color=fff&size=32',
    bgGradient: 'from-slate-900 via-slate-800 to-indigo-950',
    badge: 'POPULAR',
    // rating removed
  }
];

const selfMiniAds: Ad[] = [
  {
    id: 'sm1',
    type: 'banner',
    title: 'Career Counselors',
    description: 'Expert career guidance sessions',
    ctaText: 'Find Counselor',
    ctaLink: '/counselors',
    sponsor: 'CareerPilot',
    bgGradient: 'from-blue-500 to-indigo-600'
  },
  {
    id: 'sm2',
    type: 'banner',
    title: 'Study Planner',
    description: 'AI-powered study schedules',
    ctaText: 'Plan Now',
    ctaLink: '/study-planner',
    sponsor: 'CareerPilot',
    bgGradient: 'from-purple-500 to-pink-600'
  },
  {
    id: 'sm3',
    type: 'banner',
    title: 'Jobs & Internships',
    description: 'Curated opportunities for you',
    ctaText: 'Browse Jobs',
    ctaLink: '/jobs',
    sponsor: 'CareerPilot',
    bgGradient: 'from-green-500 to-emerald-600'
  },
  {
    id: 'sm4',
    type: 'banner',
    title: 'Roommate Finder',
    description: 'Find compatible roommates',
    ctaText: 'Find Match',
    ctaLink: '/roommate',
    sponsor: 'CareerPilot',
    bgGradient: 'from-rose-500 to-red-600'
  }
];

// ── External / Third-Party Ads (for future growth phase) ─────
const externalAds: Ad[] = [
  {
    id: '1',
    type: 'promo',
    title: 'Get 50% Off on Premium Coaching',
    description: 'Unlock unlimited access to all expert teachers and study materials',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=200&fit=crop&q=75&fm=webp',
    ctaText: 'Claim Offer',
    ctaLink: '/premium',
    sponsor: 'CareerPilot Premium',
    bgGradient: 'from-violet-600 via-purple-600 to-indigo-700',
    badge: 'LIMITED TIME',
    discount: '50% OFF',
    expiresIn: '2 days left'
  },
  {
    id: '2',
    type: 'featured',
    title: 'IIT-JEE Crash Course 2026',
    description: 'Intensive preparation by IIT alumni — structured syllabus, mock tests, and doubt clearing',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=200&fit=crop&q=75&fm=webp',
    ctaText: 'Enroll Now',
    ctaLink: '/courses/jee',
    sponsor: 'TopRankers Academy',
    sponsorLogo: 'https://ui-avatars.com/api/?name=TR&background=6366f1&color=fff&size=32',
    bgGradient: 'from-blue-600 via-cyan-600 to-teal-500',
    badge: 'TRENDING',
    rating: undefined
  },
  {
    id: '3',
    type: 'sponsored',
    title: 'Find Your Dream PG Near Campus',
    description: 'Verified accommodations with 0% brokerage. Book online in minutes!',
    image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400&h=200&fit=crop&q=75&fm=webp',
    ctaText: 'Browse PGs',
    ctaLink: '/accommodation',
    sponsor: 'NestAway Partner',
    sponsorLogo: 'https://ui-avatars.com/api/?name=NA&background=10b981&color=fff&size=32',
    bgGradient: 'from-emerald-500 via-green-600 to-teal-600',
    badge: 'FEATURED',
  },
  {
    id: '4',
    type: 'promo',
    title: 'Free Self-Paced Career Assessment',
    description: 'Discover your ideal career path with our AI-powered assessment',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=200&fit=crop&q=75&fm=webp',
    ctaText: 'Start Free Test',
    ctaLink: '/assessment',
    sponsor: 'CareerPilot',
    bgGradient: 'from-orange-500 via-rose-500 to-pink-600',
    badge: 'FREE',
    // no discount value
  },
  {
    id: '5',
    type: 'banner',
    title: 'UPSC 2026 Prelims Batch',
    description: 'Complete preparation with mock tests & mentorship',
    image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&h=200&fit=crop&q=75&fm=webp',
    ctaText: 'Join Now',
    ctaLink: '/courses/upsc',
    sponsor: 'Civil Services Academy',
    sponsorLogo: 'https://ui-avatars.com/api/?name=CSA&background=f59e0b&color=fff&size=32',
    bgGradient: 'from-amber-500 via-orange-600 to-red-600',
    badge: 'NEW BATCH',
    // rating removed
  }
];

const externalMiniAds: Ad[] = [
  {
    id: 'm1',
    type: 'banner',
    title: 'NEET Preparation',
    description: 'Expert faculty guidance',
    ctaText: 'Explore',
    ctaLink: '/courses/neet',
    sponsor: 'MedPrep',
    bgGradient: 'from-blue-500 to-indigo-600'
  },
  {
    id: 'm2',
    type: 'banner',
    title: 'Study Abroad',
    description: 'Free counseling session',
    ctaText: 'Book Now',
    ctaLink: '/counselors',
    sponsor: 'EduGlobal',
    bgGradient: 'from-purple-500 to-pink-600'
  },
  {
    id: 'm3',
    type: 'banner',
    title: 'Coding Bootcamp',
    description: 'Comprehensive placement assistance',
    ctaText: 'Apply',
    ctaLink: '/courses/coding',
    sponsor: 'CodeMaster',
    bgGradient: 'from-green-500 to-emerald-600'
  },
  {
    id: 'm4',
    type: 'banner',
    title: 'MBA Prep',
    description: 'CAT/GMAT courses',
    ctaText: 'Start',
    ctaLink: '/courses/mba',
    sponsor: 'BSchool Pro',
    bgGradient: 'from-rose-500 to-red-600'
  }
];

// ── Select ads based on mode ─────────────────────────────────
const sampleAds = AD_MODE === 'self' ? selfPromoAds : externalAds;
const miniAds = AD_MODE === 'self' ? selfMiniAds : externalMiniAds;
const isSelfPromo = AD_MODE === 'self';

interface AdBannerProps {
  variant?: 'carousel' | 'featured' | 'grid' | 'sticky' | 'full';
  showClose?: boolean;
  autoPlay?: boolean;
  interval?: number;
}

const AdBanner: React.FC<AdBannerProps> = ({ 
  variant = 'carousel',
  showClose = true,
  autoPlay = true,
  interval = 5000 
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  // Auto-rotate carousel
  useEffect(() => {
    if (!autoPlay || isPaused || variant !== 'carousel') return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % sampleAds.length);
    }, interval);
    return () => clearInterval(timer);
  }, [autoPlay, isPaused, interval, variant]);

  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % sampleAds.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + sampleAds.length) % sampleAds.length);

  if (!isVisible) return null;

  // Carousel variant - Main featured ads slider
  if (variant === 'carousel') {
    return (
      <div 
        className="relative w-full overflow-hidden ad-carousel-placeholder"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Ad Label */}
        <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
          <span className="px-2 py-1 bg-black/40 backdrop-blur-sm text-white/80 text-[10px] font-medium rounded-full flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            {isSelfPromo ? 'Featured' : 'Sponsored'}
          </span>
        </div>

        {/* Close Button */}
        {showClose && (
          <button
            onClick={() => setIsVisible(false)}
            className="absolute top-3 right-3 z-20 p-1.5 bg-black/40 backdrop-blur-sm rounded-full text-white/80 hover:text-white hover:bg-black/60 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Carousel Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.4 }}
            className={`relative min-h-[180px] sm:min-h-[200px] md:min-h-[220px] bg-gradient-to-r ${sampleAds[currentIndex].bgGradient} rounded-2xl overflow-hidden`}
          >
            {/* Background Image Overlay */}
            {sampleAds[currentIndex].image && (
              <div 
                className="absolute inset-0 opacity-20"
                style={{ 
                  backgroundImage: `url(${sampleAds[currentIndex].image})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              />
            )}

            {/* Content */}
            <div className="relative h-full flex flex-col justify-center px-4 sm:px-6 md:px-8 py-10 sm:py-8">
              <div className="flex-1 flex flex-col justify-center">
                {/* Badge */}
                {sampleAds[currentIndex].badge && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-black/40 backdrop-blur-sm text-white text-[10px] sm:text-xs font-bold rounded-full mb-2 w-fit">
                    {sampleAds[currentIndex].badge === 'LIMITED TIME' && <Clock className="w-3 h-3" />}
                    {sampleAds[currentIndex].badge === 'TRENDING' && <Zap className="w-3 h-3" />}
                    {sampleAds[currentIndex].badge === 'FREE' && <Gift className="w-3 h-3" />}
                    {sampleAds[currentIndex].badge === 'NEW' && <Sparkles className="w-3 h-3" />}
                    {sampleAds[currentIndex].badge === 'VERIFIED' && <Star className="w-3 h-3" />}
                    {sampleAds[currentIndex].badge === 'POPULAR' && <Zap className="w-3 h-3" />}
                    {sampleAds[currentIndex].badge === 'NEW BATCH' && <Sparkles className="w-3 h-3" />}
                    {sampleAds[currentIndex].badge}
                  </span>
                )}

                {/* Title */}
                <h3 className="text-base sm:text-xl md:text-2xl font-bold text-white mb-1 sm:mb-2 leading-tight">
                  {sampleAds[currentIndex].title}
                </h3>

                {/* Description */}
                <p className="text-white/80 text-xs sm:text-sm mb-2 sm:mb-3 line-clamp-1 sm:line-clamp-2">
                  {sampleAds[currentIndex].description}
                </p>

                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2 sm:mb-3 text-[10px] sm:text-xs text-white/70">
                  {sampleAds[currentIndex].discount && (
                    <span className="flex items-center gap-1 font-semibold text-yellow-300">
                      <Percent className="w-3 h-3" />
                      {sampleAds[currentIndex].discount}
                    </span>
                  )}
                  {sampleAds[currentIndex].expiresIn && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {sampleAds[currentIndex].expiresIn}
                    </span>
                  )}
                  {sampleAds[currentIndex].rating && (
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      {sampleAds[currentIndex].rating}
                    </span>
                  )}
                </div>

                {/* CTA Button */}
                <a
                  href={sampleAds[currentIndex].ctaLink}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-full text-xs sm:text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-all shadow-lg dark:shadow-gray-900/30 hover:shadow-xl w-fit"
                >
                  {sampleAds[currentIndex].ctaText}
                  <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                </a>
              </div>
            </div>

            {/* Right Side Image */}
            <div className="hidden lg:block absolute right-6 top-1/2 -translate-y-1/2 w-44 h-28 rounded-xl overflow-hidden shadow-2xl">
              {sampleAds[currentIndex].image && (
                <img 
                  src={sampleAds[currentIndex].image} 
                  alt={sampleAds[currentIndex].title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  width={176}
                  height={112}
                />
              )}
            </div>

            {/* Sponsor Info */}
            <div className="absolute bottom-2 sm:bottom-3 right-3 sm:right-4 flex items-center gap-1.5 sm:gap-2">
              {sampleAds[currentIndex].sponsorLogo && (
                <img 
                  src={sampleAds[currentIndex].sponsorLogo} 
                  alt={sampleAds[currentIndex].sponsor}
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full"
                  loading="lazy"
                  width={24}
                  height={24}
                />
              )}
              <span className="text-white/60 text-[10px] sm:text-xs hidden xs:inline">
                {isSelfPromo ? '' : `by ${sampleAds[currentIndex].sponsor}`}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 bg-black/40 hover:bg-black/60 backdrop-blur-sm rounded-full text-white transition-all z-10"
        >
          <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 bg-black/40 hover:bg-black/60 backdrop-blur-sm rounded-full text-white transition-all z-10"
        >
          <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
        </button>

        {/* Dots Indicator */}
        <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 sm:gap-1.5 z-10">
          {sampleAds.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-1.5 rounded-full transition-all ${
                index === currentIndex 
                  ? 'w-6 bg-white dark:bg-gray-800' 
                  : 'w-1.5 bg-white dark:bg-gray-800/50 hover:bg-white dark:bg-gray-800/70'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  // Grid variant - Multiple mini ads
  if (variant === 'grid') {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {miniAds.map((ad) => (
          <motion.a
            key={ad.id}
            href={ad.ctaLink}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            className="relative p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl shadow-card hover:shadow-card-hover hover:border-primary-300 dark:hover:border-primary-600 transition-all group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="w-2 h-2 rounded-full bg-primary-500" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                {ad.sponsor || 'CareerPilot'}
              </span>
            </div>

            <div className="flex-1 my-1">
              <h4 className="text-slate-900 dark:text-white font-semibold text-sm mb-1 leading-snug group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                {ad.title}
              </h4>
              <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 leading-relaxed">
                {ad.description}
              </p>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
              <span className="text-xs font-medium text-primary-600 dark:text-primary-400 flex items-center gap-1 group-hover:gap-1.5 transition-all">
                {ad.ctaText}
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </motion.a>
        ))}
      </div>
    );
  }

  // Featured variant - Single large featured ad
  if (variant === 'featured') {
    const ad = sampleAds[0];
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative bg-gradient-to-r ${ad.bgGradient} rounded-2xl overflow-hidden`}
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 sm:w-96 h-64 sm:h-96 bg-white dark:bg-gray-800 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 sm:w-64 h-48 sm:h-64 bg-white dark:bg-gray-800 rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>

        <div className="relative p-4 sm:p-6 md:p-8 flex flex-col md:flex-row items-center gap-4 sm:gap-6">
          {/* Content */}
          <div className="flex-1 text-center md:text-left">
            <span className="inline-flex items-center gap-1 px-2 sm:px-3 py-1 bg-white dark:bg-gray-800/20 backdrop-blur-sm text-white text-[10px] sm:text-xs font-bold rounded-full mb-2 sm:mb-3">
              {isSelfPromo ? <Sparkles className="w-3 h-3" /> : <Gift className="w-3 h-3" />}
              {isSelfPromo ? 'PLATFORM HIGHLIGHT' : 'SPECIAL OFFER'}
            </span>
            <h2 className="text-lg sm:text-2xl md:text-3xl font-bold text-white mb-1 sm:mb-2">{ad.title}</h2>
            <p className="text-white/80 text-xs sm:text-sm mb-3 sm:mb-4">{ad.description}</p>
            
            <div className="flex items-center justify-center md:justify-start gap-3 sm:gap-4 mb-3 sm:mb-4">
              {ad.discount ? (
                <>
                  <div className="text-center">
                    <p className="text-xl sm:text-3xl font-bold text-yellow-300">{ad.discount}</p>
                    <p className="text-white/60 text-[10px] sm:text-xs">Discount</p>
                  </div>
                  <div className="w-px h-8 sm:h-10 bg-white dark:bg-gray-800/20" />
                </>
              ) : null}
              {ad.rating ? (
                <div className="text-center">
                  <p className="text-base sm:text-xl font-bold text-white flex items-center gap-1">
                    <Star className="w-3 h-3 sm:w-4 sm:h-4 fill-yellow-400 text-yellow-400" />
                    {ad.rating} Rating
                  </p>
                  <p className="text-white/60 text-[10px] sm:text-xs">User Reviews</p>
                </div>
              ) : null}
              {ad.expiresIn ? (
                <>
                  <div className="w-px h-8 sm:h-10 bg-white dark:bg-gray-800/20" />
                  <div className="text-center">
                    <p className="text-base sm:text-xl font-bold text-white flex items-center gap-1">
                      <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                      {ad.expiresIn}
                    </p>
                    <p className="text-white/60 text-[10px] sm:text-xs">Hurry up!</p>
                  </div>
                </>
              ) : null}
            </div>

            <a
              href={ad.ctaLink}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-full text-sm font-bold hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-all shadow-lg dark:shadow-gray-900/30"
            >
              {ad.ctaText}
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </a>
          </div>

          {/* Image */}
          <div className="hidden sm:block w-full md:w-72 lg:w-80 h-40 md:h-48 lg:h-56 rounded-xl overflow-hidden shadow-2xl">
            {ad.image && (
              <img 
                src={ad.image} 
                alt={ad.title}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>

        {/* Label */}
        <div className="absolute top-3 sm:top-4 left-3 sm:left-4 flex items-center gap-2">
          <span className="px-2 py-0.5 sm:py-1 bg-black/30 backdrop-blur-sm text-white/70 text-[9px] sm:text-[10px] font-medium rounded-full flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            {isSelfPromo ? 'Featured' : 'Sponsored'}
          </span>
        </div>

        {showClose && (
          <button
            onClick={() => setIsVisible(false)}
            className="absolute top-3 sm:top-4 right-3 sm:right-4 p-1 sm:p-1.5 bg-black/30 backdrop-blur-sm rounded-full text-white/70 hover:text-white transition-all"
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        )}
      </motion.div>
    );
  }

  // Sticky variant - Small sticky banner at top
  if (variant === 'sticky') {
    return (
      <div
        className="bg-slate-900 border-b border-slate-800 py-2 px-3 sm:px-4 ad-sticky-placeholder"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 bg-primary-500/20 text-primary-300 border border-primary-500/30 text-[10px] font-bold rounded-full flex-shrink-0">
              <Zap className="w-3 h-3 text-amber-400" />
              NEW
            </span>
            <p className="text-slate-300 text-xs sm:text-sm font-medium truncate">
              <span className="hidden md:inline font-semibold text-white">{isSelfPromo ? 'Discover Your Career Path: ' : 'Special Offer: '}</span>
              {isSelfPromo 
                ? 'Take our free AI-powered Career Assessment now!'
                : 'Get 50% off on premium mentorship!'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <a
              href={isSelfPromo ? '/assessment' : '/premium'}
              className="px-3 py-1 bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold rounded-lg transition-all whitespace-nowrap shadow-sm hover:shadow"
            >
              {isSelfPromo ? 'Start Free' : 'Claim Now'}
            </a>
            {showClose && (
              <button
                onClick={() => setIsVisible(false)}
                className="p-1 text-slate-400 hover:text-white transition-all rounded-md"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Full variant - Full-width banner
  if (variant === 'full') {
    return (
      <div className="relative bg-gradient-to-r from-slate-900 via-purple-900 to-slate-900 py-6 sm:py-8 md:py-12 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-32 sm:w-64 h-32 sm:h-64 bg-purple-500/30 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-32 sm:w-64 h-32 sm:h-64 bg-indigo-500/30 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        </div>

        <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-[10px] sm:text-xs font-bold rounded-full mb-3 sm:mb-4">
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              {isSelfPromo ? 'DISCOVER OUR PLATFORM' : 'EXCLUSIVE PARTNER OFFERS'}
            </span>
            <h2 className="text-xl sm:text-2xl md:text-4xl font-bold text-white mb-2 sm:mb-4">
              {isSelfPromo ? 'Everything You Need for Career Success' : 'Unlock Your Learning Potential'}
            </h2>
            <p className="text-white/70 text-xs sm:text-sm md:text-base mb-4 sm:mb-6 max-w-2xl mx-auto">
              {isSelfPromo
                ? 'Explore all the powerful tools CareerPilot offers to guide your journey'
                : 'Explore exclusive deals from our trusted education partners'}
            </p>
          </div>

          {/* Feature/Partner Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mt-4 sm:mt-6">
            {miniAds.map((ad, index) => (
              <motion.a
                key={ad.id}
                href={ad.ctaLink}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-xl p-3 sm:p-4 transition-all group"
              >
                <h4 className="text-white font-semibold text-xs sm:text-sm mb-1">{ad.title}</h4>
                <p className="text-white/70 text-[10px] sm:text-xs mb-1.5 sm:mb-2 line-clamp-2">{ad.description}</p>
                <span className="text-purple-300 text-[10px] sm:text-xs font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                  {ad.ctaText}
                  <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                </span>
              </motion.a>
            ))}
          </div>

          <p className="text-center text-white/40 text-[10px] sm:text-xs mt-4 sm:mt-6">
            {isSelfPromo ? 'Powered by CareerPilot — Your career companion' : 'Sponsored content from our partners'}
          </p>
        </div>

        {showClose && (
          <button
            onClick={() => setIsVisible(false)}
            className="absolute top-3 sm:top-4 right-3 sm:right-4 p-1.5 sm:p-2 bg-white dark:bg-gray-800/10 backdrop-blur-sm rounded-full text-white/60 hover:text-white transition-all"
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        )}
      </div>
    );
  }

  return null;
};

export default AdBanner;
