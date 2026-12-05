/* eslint-disable unicode-bom */
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Brain,
  Target,
  ClipboardCheck,
  ArrowRight,
  Clock,
  BarChart3,
  Award,
  Users,
  Sparkles,
  CheckCircle,
  Play,
  BookOpen,
  Compass,
  X
} from 'lucide-react';
import { getSEOMetadata, useSEO } from '../seo';
import { trackEvent } from '../utils/analytics';

const AssessmentPage: React.FC = () => {
  const [selectedAssessment, setSelectedAssessment] = useState<number | null>(null);
  const [showDemoModal, setShowDemoModal] = useState(false);
  useSEO(getSEOMetadata('/assessment'));

  const assessments = [
    {
      id: 1,
      title: 'Career Aptitude Test',
      description: 'Discover your natural abilities and strengths across different career domains.',
      duration: '20-25 mins',
      questions: 60,
      icon: Target,
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/30',
      features: [
        'Verbal Reasoning',
        'Numerical Ability',
        'Spatial Intelligence',
        'Logical Thinking',
        'Abstract Reasoning'
      ]
    },
    {
      id: 2,
      title: 'Personality Assessment',
      description: 'Understand your personality traits and how they influence your career choices.',
      duration: '15-20 mins',
      questions: 50,
      icon: Brain,
      color: 'from-purple-500 to-violet-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/30',
      features: [
        'Big Five Personality Traits',
        'Work Style Preferences',
        'Stress Management',
        'Team Dynamics',
        'Leadership Potential'
      ]
    },
    {
      id: 3,
      title: 'Interest Profiler',
      description: 'Find careers that align with your interests using the Holland Code framework.',
      duration: '10-15 mins',
      questions: 40,
      icon: Compass,
      color: 'from-teal-500 to-emerald-600',
      bgColor: 'bg-teal-50 dark:bg-teal-900/30',
      features: [
        'Realistic Activities',
        'Investigative Pursuits',
        'Artistic Expression',
        'Social Interactions',
        'Enterprising Tasks',
        'Conventional Work'
      ]
    }
  ];

  const benefits = [
    {
      icon: BarChart3,
      title: 'Data-Driven Insights',
      description: 'Get scientifically validated results based on established psychological frameworks.'
    },
    {
      icon: Award,
      title: 'Personalized Reports',
      description: 'Receive detailed reports with specific career recommendations tailored to you.'
    },
    {
      icon: Users,
      title: 'Counselor Guidance',
      description: 'Option to discuss results with career counselors for deeper insights.'
    },
    {
      icon: BookOpen,
      title: 'Career Resources',
      description: 'Access curated resources and learning paths for your recommended careers.'
    }
  ];

  const testimonials: { name: string; role: string; image: string; text: string }[] = [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-accent-600 via-purple-700 to-violet-800 py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        {/* Animated Background Elements */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl animate-float"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-purple-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-40 right-1/4 w-24 h-24 bg-pink-400/20 rounded-full blur-2xl animate-float" style={{ animationDelay: '2s' }}></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center text-white"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm mb-6 border border-white/20">
              <Sparkles className="w-4 h-4" />
              Scientifically Designed Assessments
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 break-words">
              Discover Your
              <span className="block mt-2 bg-gradient-to-r from-pink-300 to-yellow-300 bg-clip-text text-transparent">
                Perfect Career Path
              </span>
            </h1>
            <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
              Take our comprehensive career assessments to uncover your strengths, 
              interests, and personality traits for informed career decisions.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="#assessments" className="btn-primary bg-white dark:bg-gray-800 text-purple-700 dark:text-purple-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 touch-manipulation">
                Start Assessment
                <ArrowRight className="ml-2 w-5 h-5" />
              </a>
              <button
                type="button"
                onClick={() => setShowDemoModal(true)}
                className="btn-secondary border-white/30 text-white bg-white/10 hover:bg-white/20 flex items-center gap-2 touch-manipulation"
              >
                <Play className="w-5 h-5" />
                Watch Demo
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white dark:bg-gray-800 py-12 border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: 'Free', label: 'Psychometric Assessment' },
              { value: 'AI', label: 'Career Matching' },
              { value: 'Diverse', label: 'Career Paths Covered' },
              { value: 'All Major', label: 'Subject Streams' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="text-3xl font-bold text-accent-600 dark:text-accent-400">{stat.value}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Assessments Section */}
      <section id="assessments" className="scroll-mt-28 lg:scroll-mt-32 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
              Choose Your Assessment
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Each assessment is designed to evaluate different aspects of your career potential
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {assessments.map((assessment, index) => (
              <motion.div
                key={assessment.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`bg-white dark:bg-gray-800 rounded-2xl shadow-soft overflow-hidden hover:shadow-xl dark:shadow-gray-900/40 transition-all duration-300 cursor-pointer ${
                  selectedAssessment === assessment.id ? 'ring-2 ring-accent-500' : ''
                }`}
                onClick={() => setSelectedAssessment(assessment.id)}
              >
                {/* Header */}
                <div className={`bg-gradient-to-r ${assessment.color} p-6 text-white`}>
                  <assessment.icon className="w-12 h-12 mb-4" />
                  <h3 className="text-xl font-bold mb-2">{assessment.title}</h3>
                  <p className="text-white/80 text-sm">{assessment.description}</p>
                </div>

                {/* Body */}
                <div className="p-6">
                  <div className="flex items-center gap-6 mb-6 text-sm text-gray-600 dark:text-gray-400">
                    <span className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {assessment.duration}
                    </span>
                    <span className="flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4" />
                      {assessment.questions} Questions
                    </span>
                  </div>

                  <div className="space-y-2 mb-6">
                    {assessment.features.slice(0, 4).map((feature, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        {feature}
                      </div>
                    ))}
                    {assessment.features.length > 4 && (
                      <div className="text-sm text-gray-400 dark:text-gray-500 dark:text-gray-400">
                        +{assessment.features.length - 4} more
                      </div>
                    )}
                  </div>

                  <Link
                    to="/assessment/take"
                    onClick={() => trackEvent('assessment_started', { assessment_id: assessment.id, assessment_title: assessment.title })}
                    className={`w-full btn-primary bg-gradient-to-r ${assessment.color} border-none flex items-center justify-center gap-2 touch-manipulation py-4`}
                  >
                    Start Assessment
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Complete Package */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="mt-12 bg-gradient-to-r from-accent-600 to-purple-600 rounded-2xl p-8 md:p-12 text-white"
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-sm mb-4">
                  <Sparkles className="w-4 h-4" />
                  Free Self-Assessment
                </div>
                <h3 className="text-2xl md:text-3xl font-bold mb-3">Complete 4-Part Self-Assessment Suite</h3>
                <p className="text-white/90 mb-4 max-w-lg">
                  Complete Interests (RIASEC), Aptitude Snapshot, Learning Style, and Work Values in one
                  guided session and receive an immediate Career DNA report — no sign-up required.
                </p>
                <ul className="flex flex-wrap gap-4 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    All 4 Dimensions
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Instant Career DNA Report
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    100% Free Access
                  </li>
                </ul>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-2">Free</div>
                <div className="text-white/80 text-sm mb-4">No credit card or fee required</div>
                <Link to="/assessment/take" className="btn-primary bg-white dark:bg-gray-800 text-purple-700 dark:text-purple-300 hover:bg-gray-100 dark:hover:bg-gray-700 touch-manipulation">
                  Start 4-Part Assessment
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
              Why Take Our Assessments?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Our assessments are designed using established psychometric methodologies
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="w-16 h-16 mx-auto mb-4 bg-accent-100 dark:bg-accent-900/30 rounded-2xl flex items-center justify-center">
                  <benefit.icon className="w-8 h-8 text-accent-600 dark:text-accent-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">{benefit.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials (rendered only when verified entries exist) */}
      {testimonials.length > 0 && (
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
              Success Stories
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Hear from students who found their path
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-soft"
              >
                <p className="text-gray-600 dark:text-gray-300 mb-6 italic">"{testimonial.text}"</p>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-semibold text-gray-800 dark:text-white">{testimonial.name}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{testimonial.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-accent-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to Discover Your Career Path?
            </h2>
            <p className="text-xl text-white/80 mb-8">
              Complete our structured 4-part career assessment and receive instant educational pathway insights.
            </p>
            <a href="#assessments" className="btn-primary bg-white dark:bg-gray-800 text-purple-700 dark:text-purple-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 inline-flex items-center touch-manipulation">
              Start Free Assessment
              <ArrowRight className="ml-2 w-5 h-5" />
            </a>
          </motion.div>
        </div>
      </section>

      {showDemoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Assessment walkthrough preview"
          onClick={() => setShowDemoModal(false)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 dark:border-gray-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">How the 4-Part Assessment Works</h3>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                aria-label="Close assessment preview"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ol className="space-y-3 text-sm text-gray-600 dark:text-gray-300 mb-6">
              <li><strong className="text-gray-900 dark:text-white">1. Career Interests (RIASEC):</strong> 12 quick prompts measuring Realistic, Investigative, Artistic, Social, Enterprising, and Conventional affinity.</li>
              <li><strong className="text-gray-900 dark:text-white">2. Aptitude Snapshot:</strong> 15 logical, verbal, and numerical questions with instant scoring.</li>
              <li><strong className="text-gray-900 dark:text-white">3. Learning Style &amp; Work Values:</strong> Identifies your strongest study preference and ideal work environment.</li>
              <li><strong className="text-gray-900 dark:text-white">4. Immediate Career DNA Report:</strong> Radar chart, Class 10/12 stream recommendations, and next-step career roadmaps — usable immediately without sign-up.</li>
            </ol>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl"
              >
                Close
              </button>
              <Link
                to="/assessment/take"
                onClick={() => setShowDemoModal(false)}
                className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl inline-flex items-center gap-1.5"
              >
                Start Free Now <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentPage;

