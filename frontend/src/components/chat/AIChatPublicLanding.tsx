import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Sparkles,
  GraduationCap,
  Compass,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  MessageSquare,
  ShieldCheck,
  Zap,
  HelpCircle,
} from 'lucide-react';

const SAMPLE_PROMPTS = [
  {
    category: 'Class 10 & 12 Streams',
    prompt: 'Should I choose PCM, PCB, or Commerce with Maths for software engineering vs economics careers?',
    icon: Compass,
  },
  {
    category: 'College Cutoffs',
    prompt: 'What was the closing cutoff rank for CSE at NIT Trichy and NIT Surathkal in JoSAA Round 6?',
    icon: GraduationCap,
  },
  {
    category: 'Exam Strategy',
    prompt: 'How should I schedule revision for JEE Main Session 1 alongside Class 12 pre-board exams?',
    icon: BookOpen,
  },
  {
    category: 'Career Pathways',
    prompt: 'What are the highest-paying career options after BCA and BSc Computer Science in India?',
    icon: Zap,
  },
];

const CAPABILITIES = [
  {
    title: 'Stream & Degree Selection',
    description: 'Personalized evaluation of natural academic strengths, syllabus demands, and career viability after Class 10 and 12.',
    icon: Compass,
  },
  {
    title: 'Admissions & Cutoffs Insight',
    description: 'Instant answers on JoSAA, CSAB, NEET MCC, and state counselling rounds grounded in official historical archives.',
    icon: GraduationCap,
  },
  {
    title: 'Competitive Exam Planning',
    description: 'Strategic roadmaps for national entrance exams including JEE, NEET, CUET, GATE, CAT, and UPSC.',
    icon: BookOpen,
  },
  {
    title: 'Fresher Career Roadmaps',
    description: 'Skill gap identification, portfolio building, and actionable preparation checklists for campus placements and internships.',
    icon: Zap,
  },
];

const FAQS = [
  {
    q: 'How does CareerPilot AI Career Guide help students?',
    a: 'CareerPilot AI acts as a dedicated educational companion. It synthesizes official admission regulations, historical cutoff archives, syllabus guidelines, and career trends to provide unbiased, structured guidance tailored to Indian students.',
  },
  {
    q: 'Is CareerPilot AI free for students?',
    a: 'Yes! CareerPilot AI is free for registered students. Simply sign in or create a free account to ask unlimited questions about streams, colleges, and exams.',
  },
  {
    q: 'Are the cutoff predictions and dates accurate?',
    a: 'Our models are trained on official gazettes and statutory archives (JoSAA, MCC, NTA, NIRF). We always present verified historical facts and direct links to conducting authority bulletins.',
  },
];

const AIChatPublicLanding: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-950 text-gray-900 dark:text-gray-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-semibold mb-6">
            <Bot className="w-4 h-4" />
            <span>AI-Powered Student Career Advisor</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight mb-6">
            AI Career Guide for Indian Students
          </h1>

          <p className="max-w-3xl mx-auto text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-8">
            Navigate your academic journey with clarity. Ask our intelligent career advisor questions on stream selection after Class 10, entrance exam cutoffs, college admissions, and post-12th degree pathways.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/login?redirectTo=/ai-chat"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base shadow-lg shadow-indigo-500/20 transition-all hover:scale-[1.02]"
            >
              <MessageSquare className="w-5 h-5" />
              <span>Start Free Career Chat</span>
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-semibold text-base border border-gray-300 dark:border-gray-700 transition-all"
            >
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Free for All Students</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Grounded in Official JoSAA & NIRF Data</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Focused, Clutter-Free AI Workspace</span>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Student Prompts */}
      <section className="py-12 lg:py-16 bg-white dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-3">
              Explore What Students Ask Our AI Advisor
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              Click any question below to sign in and receive an instant, personalized breakdown.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {SAMPLE_PROMPTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link
                  key={idx}
                  to={`/login?redirectTo=/ai-chat`}
                  className="group p-5 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-400 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="mb-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                      <Icon className="w-4 h-4" />
                      <span>{item.category}</span>
                    </div>
                    <p className="text-gray-800 dark:text-gray-200 font-medium text-sm sm:text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      "{item.prompt}"
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-3 border-t border-gray-200 dark:border-gray-700/60">
                    <span>Ask this in AI Guide</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform Capabilities */}
      <section className="py-12 lg:py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-gray-200 dark:border-gray-800">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-3">
            Comprehensive Guidance Capabilities
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base max-w-2xl mx-auto">
            Combining machine intelligence with statutory datasets to assist students at every stage from Class 10 to their first professional role.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/80 shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{cap.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{cap.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 lg:py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-3">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/80"
            >
              <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-2 flex items-start gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                <span>{faq.q}</span>
              </h3>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 pl-7 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/login?redirectTo=/ai-chat"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base shadow-lg shadow-indigo-500/20 transition-all hover:scale-[1.02]"
          >
            <Bot className="w-5 h-5" />
            <span>Launch AI Career Guide</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AIChatPublicLanding;
