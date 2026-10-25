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
  Sparkles,
  GraduationCap,
  Compass,
  TrendingUp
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
    { year: 'Aug 2025', title: '🏠 PG & Hostel Finder', description: 'Added the Accommodation module to help students moving to new cities find verified PG and hostel options — a real need seen among LPU peers.' },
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center text-white"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800/10 backdrop-blur-sm rounded-full text-sm mb-6">
              <Sparkles className="w-4 h-4" />
              Our Story
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Empowering Students to
              <span className="block mt-2 bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                Find Their Path
              </span>
            </h1>
            <p className="text-xl text-white/80 max-w-3xl mx-auto">
              We believe every student deserves access to quality career guidance. 
              Our mission is to bridge the gap between potential and opportunity.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white dark:bg-gray-800 border-b dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '2025', label: 'Founded', icon: GraduationCap },
              { value: '1', label: 'Solo Builder', icon: Users },
              { value: '6+', label: 'Core Features', icon: Globe },
              { value: '100%', label: 'Passion-Driven', icon: Heart }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="w-12 h-12 mx-auto mb-3 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="text-3xl font-bold text-gray-800 dark:text-gray-100">{stat.value}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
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
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="relative"
            >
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
            </motion.div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              Our Core Values
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              These principles guide everything we do at CareerPilot
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 text-center hover:shadow-lg dark:shadow-gray-900/30 transition-shadow"
              >
                <div className="w-14 h-14 mx-auto mb-4 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center">
                  <value.icon className="w-7 h-7 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">{value.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              Our Journey
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              A real story — built by one student, for every student
            </p>
          </motion.div>

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary-500 to-secondary-500"></div>

            {milestones.map((milestone, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`relative flex ${index % 2 === 0 ? 'md:flex-row-reverse' : ''} gap-8 mb-8`}
              >
                <div className={`flex-1 ${index % 2 === 0 ? 'md:text-right' : ''}`}>
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-soft hover:shadow-lg dark:shadow-gray-900/30 transition-shadow">
                    <div className="text-primary-600 dark:text-primary-400 font-bold mb-1">{milestone.year}</div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">{milestone.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{milestone.description}</p>
                  </div>
                </div>
                <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-4 h-4 bg-primary-500 rounded-full border-4 border-white shadow"></div>
                <div className="flex-1 hidden md:block"></div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              Meet Our Leadership
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Passionate educators and technologists working together to transform career guidance
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-32 h-32 mx-auto rounded-full object-cover mb-4 border-4 border-primary-100 dark:border-primary-900"
                />
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{member.name}</h3>
                <p className="text-primary-600 dark:text-primary-400 text-sm mb-2">{member.role}</p>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{member.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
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
          </motion.div>
        </div>
      </section>

      {/* Legal Entity Notice */}
      <section className="py-8 bg-gray-100 dark:bg-gray-800/60 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {SITE_CONFIG.fullEntityString}
          </p>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
