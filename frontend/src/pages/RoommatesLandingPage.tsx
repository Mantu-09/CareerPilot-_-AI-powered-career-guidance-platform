import React from 'react';
import { Link } from 'react-router-dom';
import { Users, ShieldCheck, HeartHandshake, Search } from 'lucide-react';
import { getSEOMetadata, useSEO } from '../seo';

const RoommatesLandingPage: React.FC = () => {
  useSEO(getSEOMetadata('/roommates'));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <section className="max-w-5xl mx-auto px-4 py-16">
        <p className="text-sm font-semibold text-cyan-600 mb-3">RentMate by CareerPilot</p>
        <h1 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
          Find Roommates for Student Life in India
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl">
          Create your profile, match by budget and lifestyle, and connect with verified students to share accommodation safely.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/register"
            className="px-5 py-3 rounded-lg bg-cyan-600 text-white font-semibold hover:bg-cyan-700 transition-colors"
          >
            Create Free Account
          </Link>
          <Link
            to="/roommate/search"
            className="px-5 py-3 rounded-lg border border-cyan-600 text-cyan-700 dark:text-cyan-300 font-semibold hover:bg-cyan-50 dark:hover:bg-cyan-950/30 transition-colors"
          >
            Start Matching
          </Link>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 pb-16 grid md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
          <Users className="w-6 h-6 text-cyan-600 mb-2" />
          <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Smart Compatibility</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">Match on study routine, preferences, and monthly budget.</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
          <ShieldCheck className="w-6 h-6 text-cyan-600 mb-2" />
          <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Safety First</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">Verified profiles and in-app conversation controls reduce risk.</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
          <HeartHandshake className="w-6 h-6 text-cyan-600 mb-2" />
          <h2 className="font-semibold text-gray-900 dark:text-white mb-2">Student Focused</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">Built for students relocating for colleges, coaching, and jobs.</p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 pb-20">
        <div className="bg-cyan-50 dark:bg-cyan-950/20 border border-cyan-100 dark:border-cyan-900 rounded-xl p-6">
          <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-300 font-semibold mb-2">
            <Search className="w-5 h-5" />
            How It Works
          </div>
          <ol className="list-decimal pl-6 text-gray-700 dark:text-gray-300 space-y-2">
            <li>Create your roommate profile with preferences.</li>
            <li>Browse matching students based on compatibility.</li>
            <li>Connect and finalize your shared accommodation plan.</li>
          </ol>
        </div>
      </section>
    </div>
  );
};

export default RoommatesLandingPage;
