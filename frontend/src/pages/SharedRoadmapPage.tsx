/* eslint-disable unicode-bom */
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Compass, ArrowRight, Eye, AlertCircle, Loader2 } from 'lucide-react';
import { getSharedRoadmap, SharedRoadmapData } from '../services/aiApi';
import RoadmapCard from '../components/chat/cards/RoadmapCard';

// â”€â”€â”€ Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const SharedRoadmapPage: React.FC = () => {
  const { shareId } = useParams<{ shareId: string }>();

  const [state, setState] = useState<'loading' | 'found' | 'notfound' | 'error'>('loading');
  const [data, setData] = useState<SharedRoadmapData | null>(null);

  useEffect(() => {
    if (!shareId) {
      setState('notfound');
      return;
    }

    getSharedRoadmap(shareId)
      .then((result) => {
        setData(result);
        setState('found');
        // Update page title
        document.title = `${result.title} â€” CareerPilot`;
      })
      .catch((err) => {
        const status = err?.response?.status;
        setState(status === 404 ? 'notfound' : 'error');
      });
  }, [shareId]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/40 to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 pb-24 md:pb-0">
      {/* â”€â”€ Minimal Header â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <header className="bg-white dark:bg-gray-800/80 dark:bg-gray-900/80 backdrop-blur-sm border-b dark:border-gray-700 border-gray-200 dark:border-gray-800 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 group touch-manipulation">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center shadow-sm group-hover:shadow-violet-400/30 transition-shadow">
              <Compass className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-gray-900 dark:text-white text-sm">CareerPilot</span>
              <span className="hidden sm:block text-[10px] text-gray-500 dark:text-gray-400 -mt-0.5">
                AI Career Guidance Platform
              </span>
            </div>
          </Link>
        </div>
      </header>

      {/* â”€â”€ Main Content â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <main className="max-w-2xl mx-auto px-4 py-10">

        {/* Loading */}
        {state === 'loading' && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md">
              <Loader2 className="w-6 h-6 text-white animate-spin" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Loading career roadmapâ€¦</p>
          </div>
        )}

        {/* Not Found / Expired */}
        {(state === 'notfound' || state === 'error') && (
          <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
            <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
              <AlertCircle className="w-7 h-7 text-red-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
                {state === 'notfound' ? 'Roadmap Not Found' : 'Something Went Wrong'}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm">
                {state === 'notfound'
                  ? 'This roadmap has expired or the link is incorrect. Roadmap links are valid for 90 days.'
                  : 'We couldn\'t load this roadmap right now. Please try again in a moment.'}
              </p>
            </div>
            <Link
              to="/ai-chat"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold hover:from-violet-700 hover:to-purple-700 transition-all shadow-md shadow-violet-500/20 touch-manipulation h-11"
            >
              Create Your Own Roadmap
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Found */}
        {state === 'found' && data && (
          <>
            {/* Label above card */}
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-xs font-semibold">
                <Compass className="w-3 h-3" />
                Shared Career Roadmap
              </span>
            </div>

            {/* RoadmapCard rendered read-only (no Share button) */}
            <RoadmapCard
              title={data.roadmapData.title}
              steps={data.roadmapData.steps}
              exam_date={data.roadmapData.exam_date}
              weeks={data.roadmapData.weeks}
              readOnly
            />

            {/* View count */}
            <div className="flex justify-end mt-2">
              <span className="inline-flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500 dark:text-gray-400">
                <Eye className="w-3 h-3" />
                Viewed {data.viewCount.toLocaleString('en-IN')} {data.viewCount === 1 ? 'time' : 'times'}
              </span>
            </div>

            {/* CTA Banner */}
            <div className="mt-8 rounded-2xl border dark:border-gray-700 border-violet-200 dark:border-violet-800/50 bg-gradient-to-br from-violet-600 to-purple-700 p-6 text-center shadow-lg shadow-violet-500/10">
              <p className="text-violet-100 text-xs font-medium uppercase tracking-wider mb-1">
                This career roadmap was created with
              </p>
              <h3 className="text-white text-xl font-bold mb-1 break-words">CareerPilot AI</h3>
              <p className="text-violet-200 text-sm mb-5">
                Get personalised career guidance, college recommendations, mock interviews and more â€” completely free.
              </p>
              <Link
                to="/ai-chat"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white dark:bg-gray-800 text-violet-700 dark:text-violet-300 font-bold text-sm hover:bg-violet-50 dark:hover:bg-violet-900/30 dark:bg-violet-900/30 transition-colors shadow-md touch-manipulation h-11"
              >
                Get Your Free Career Guidance
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </main>

      {/* â”€â”€ Footer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <footer className="text-center py-8 text-xs text-gray-400 dark:text-gray-400">
        Â© {new Date().getFullYear()} CareerPilot â€” AI-Powered Career Guidance for Indian Students
      </footer>
    </div>
  );
};

export default SharedRoadmapPage;

