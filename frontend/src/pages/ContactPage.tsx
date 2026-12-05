import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  MessageCircle,
  HelpCircle,
  Building,
  CheckCircle,
  Linkedin,
  Instagram
} from 'lucide-react';
import { getSEOMetadata, useSEO } from '../seo';
import { SITE_CONFIG } from '../config/siteConfig';

const ContactPage: React.FC = () => {
  useSEO(getSEOMetadata('/contact'));
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [mailtoHref, setMailtoHref] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const subjectLine = `[CareerPilot Contact: ${formData.subject || 'General'}] from ${formData.name || 'Visitor'}`;
    const bodyLines = [
      `Name: ${formData.name}`,
      `Email: ${formData.email}`,
      formData.phone ? `Phone: ${formData.phone}` : '',
      `Topic: ${formData.subject}`,
      '',
      formData.message,
    ].filter(Boolean).join('\n');
    const href = `mailto:${SITE_CONFIG.emails.primary}?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(bodyLines)}`;
    setMailtoHref(href);
    window.location.href = href;
    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const contactInfo = [
    {
      icon: Building,
      title: 'Operating Entity',
      details: [
        SITE_CONFIG.entityName,
        SITE_CONFIG.address.line1,
        `${SITE_CONFIG.address.city}, ${SITE_CONFIG.address.state} ${SITE_CONFIG.address.postalCode}, ${SITE_CONFIG.address.country}`
      ]
    },
    {
      icon: Phone,
      title: 'Phone',
      details: [SITE_CONFIG.phone]
    },
    {
      icon: Mail,
      title: 'Email',
      details: [SITE_CONFIG.emails.primary]
    },
    {
      icon: Clock,
      title: 'Working Hours',
      details: ['Monday - Friday: 9:00 AM - 7:00 PM', 'Saturday: 10:00 AM - 5:00 PM']
    }
  ];

  const faqs = [
    {
      question: 'How do I contact CareerPilot for grievances or official inquiries?',
      answer: `You can reach our Grievance Officer at ${SITE_CONFIG.emails.grievance} or write to us at ${SITE_CONFIG.address.line1}, ${SITE_CONFIG.address.city}, ${SITE_CONFIG.address.state} ${SITE_CONFIG.address.postalCode}, India.`
    },
    {
      question: 'How do I access free study resources and past examination papers?',
      answer: 'All previous year examination papers and study notes on CareerPilot are organized by stream and accessible directly without subscription fees.'
    },
    {
      question: 'How does CareerPilot evaluate colleges and rankings?',
      answer: 'We index official AISHE directory records and National Institutional Ranking Framework (NIRF) standings where published, and clearly mark institution child records (fees, cutoffs, placements) as unavailable unless verified primary datasets exist.'
    },
    {
      question: 'What is CareerPilot operating identity?',
      answer: `CareerPilot is an educational guidance resource operated by ${SITE_CONFIG.entityName} as an independent sole proprietorship.`
    },
    {
      question: 'What are CareerPilot support hours and response times?',
      answer: `Our support desk operates Monday through Friday from 9:00 AM to 7:00 PM IST, and Saturday from 10:00 AM to 5:00 PM IST. We aim to acknowledge general support requests within 3 business days via ${SITE_CONFIG.emails.primary}.`
    },
    {
      question: 'How do I submit personal data access or correction requests?',
      answer: `Under our Privacy Policy and relevant Indian data protection norms, you may request access, rectification, or withdrawal of consent for personal profile information by writing directly to our designated Privacy Desk at ${SITE_CONFIG.emails.privacy}.`
    }
  ];

  const socialLinks = [
    { icon: Linkedin, href: SITE_CONFIG.social.linkedin, label: 'LinkedIn' },
    { icon: Instagram, href: SITE_CONFIG.social.instagram, label: 'Instagram' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-blue-800 py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        <div className="absolute top-10 right-20 w-32 h-32 bg-white dark:bg-gray-800/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-10 left-10 w-40 h-40 bg-blue-400/20 rounded-full blur-3xl"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Contact CareerPilot
            </h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Have questions? We'd love to hear from you. Send us a message 
              and we'll respond as soon as possible.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-8">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">Send us a Message</h2>
                
                {isSubmitted ? (
                  <div className="bg-green-50 dark:bg-green-900/30 rounded-xl p-6 text-center space-y-3">
                    <CheckCircle className="w-12 h-12 mx-auto text-green-500" />
                    <h3 className="text-xl font-semibold text-green-700 dark:text-green-300">Email Draft Prepared</h3>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Your message has been prepared for our support inbox ({SITE_CONFIG.emails.primary}). If your email app did not open automatically, click below to send directly:
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-1">
                      <a
                        href={mailtoHref || `mailto:${SITE_CONFIG.emails.primary}`}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold"
                      >
                        <Mail className="w-4 h-4" /> Open Email Client
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSubmitted(false);
                          setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
                        }}
                        className="px-4 py-2 rounded-xl border border-green-300 dark:border-green-700 text-green-800 dark:text-green-200 text-sm font-medium"
                      >
                        Draft Another Message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="input-field"
                          placeholder="Enter your full name"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="input-field"
                          placeholder="Enter your email address"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className="input-field"
                          placeholder="Optional phone number"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Subject *
                        </label>
                        <select
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          required
                          className="input-field"
                        >
                          <option value="">Select a subject</option>
                          <option value="general">General Inquiry</option>
                          <option value="assessment">Assessment Query</option>
                          <option value="counseling">Counseling Services</option>
                          <option value="partnership">Partnership Opportunity</option>
                          <option value="support">Technical Support</option>
                          <option value="feedback">Feedback</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Your Message *
                      </label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="input-field resize-none"
                        placeholder="How can we help you?"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary w-full md:w-auto flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="loader-small"></span>
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          Send Message
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Contact Info */}
            <div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-8 mb-8">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">Contact Info</h2>
                <div className="space-y-6">
                  {contactInfo.map((info, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
                        <info.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-1">{info.title}</h3>
                        {info.details.map((detail, i) => (
                          <p key={i} className="text-gray-600 dark:text-gray-400 text-sm">{detail}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-300">
                    <p className="font-semibold text-gray-800 dark:text-gray-100 mb-1">Grievance Officer</p>
                    <p>
                      Statutory grievance redressal details ({SITE_CONFIG.grievanceOfficer.name} &bull;{' '}
                      <a href={`mailto:${SITE_CONFIG.grievanceOfficer.email}`} className="text-primary-600 dark:text-primary-400 hover:underline">
                        {SITE_CONFIG.grievanceOfficer.email}
                      </a>
                      ) and complaint handling guidelines are published in our{' '}
                      <Link to="/privacy-policy#grievance-officer" className="text-primary-600 dark:text-primary-400 underline font-medium">
                        Grievance Officer section
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div className="bg-gradient-to-br from-primary-600 to-blue-600 rounded-2xl p-8 text-white">
                <h3 className="font-semibold mb-4">Follow Us</h3>
                <p className="text-white/80 text-sm mb-6">
                  Stay updated with the latest career tips and updates
                </p>
                <div className="flex gap-4">
                  {socialLinks.map((social, index) => (
                    <a
                      key={index}
                      href={social.href}
                      className="w-10 h-10 bg-white dark:bg-gray-800/20 rounded-full flex items-center justify-center hover:bg-white dark:bg-gray-800/30 transition-colors"
                      aria-label={social.label}
                    >
                      <social.icon className="w-5 h-5" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-12 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gray-200 dark:bg-gray-700 rounded-2xl overflow-hidden h-96 relative">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500 dark:text-gray-400">Interactive map would be displayed here</p>
                <p className="text-gray-400 text-sm">Phagwara, Punjab, India</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-full text-sm mb-4">
              <HelpCircle className="w-4 h-4" />
              Frequently Asked Questions
            </div>
            <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">
              Common Questions
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <details open key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-soft group">
                <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                  <span className="font-semibold text-gray-800 dark:text-gray-100">{faq.question}</span>
                  <span className="text-primary-600 dark:text-primary-400 group-open:rotate-180 transition-transform">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </summary>
                <div className="px-6 pb-6 text-gray-600 dark:text-gray-300">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Help */}
      <section className="py-20 bg-gray-100 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center">
              <MessageCircle className="w-12 h-12 mx-auto text-primary-600 dark:text-primary-400 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">AI Career Assistant</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Ask questions about career roadmaps, entrance exams, and Indian courses
              </p>
              <Link to="/ai-chat" className="btn-primary inline-flex items-center justify-center">
                Open AI Career Guide
              </Link>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center">
              <Phone className="w-12 h-12 mx-auto text-secondary-600 dark:text-secondary-400 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Call Us</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Speak directly with our team for urgent queries
              </p>
              <a href={`tel:${SITE_CONFIG.phoneRaw}`} className="btn-teal">
                {SITE_CONFIG.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
