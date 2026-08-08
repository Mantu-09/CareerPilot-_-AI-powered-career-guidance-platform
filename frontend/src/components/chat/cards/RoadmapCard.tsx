import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle2, Clock, CalendarDays, ExternalLink, Share2, Copy, Check, Loader2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { shareRoadmap } from '../../../services/aiApi';

export interface RoadmapStep {
  step: string;
  duration: string;
  action?: string;
}

export interface StudyPlanDailyTask {
  day: string;
  subject: string;
  topic: string;
  duration_min: number;
}

export interface StudyPlanWeek {
  week: number;
  theme: string;
  daily_tasks: StudyPlanDailyTask[];
}

export interface RoadmapCardProps {
  title: string;
  steps: RoadmapStep[];
  // Optional fields for AI-generated study plans that can be sent to the Study Planner
  exam_date?: string;
  weeks?: StudyPlanWeek[];
  /** When true, hides the Share button (used on the public SharedRoadmapPage) */
  readOnly?: boolean;
}

type ShareState = 'idle' | 'loading' | 'success' | 'error';

const RoadmapCard: React.FC<RoadmapCardProps> = ({ title, steps, exam_date, weeks, readOnly }) => {
  const navigate = useNavigate();

  // ── Share state ────────────────────────────────────────────────────────────
  const [shareState, setShareState] = useState<ShareState>('idle');
  const [shareUrl, setShareUrl] = useState('');
  const [shareError, setShareError] = useState('');
  const [showPopover, setShowPopover] = useState(false);
  const [copied, setCopied] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Close popover when clicking outside
  useEffect(() => {
    if (!showPopover) return;
    const handler = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setShowPopover(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showPopover]);

  if (!steps || steps.length === 0) return null;

  const hasStudyPlan = Array.isArray(weeks) && weeks.length > 0;

  const openInPlanner = () => {
    const planData = { title, exam_date, weeks };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(planData))));
    // Backup in localStorage
    try {
      localStorage.setItem('careerpilot_study_plan', JSON.stringify(planData));
    } catch {
      // non-fatal
    }
    navigate(`/study-planner?plan=${encoded}&tab=ai-plan`);
  };

  const handleShare = async () => {
    if (shareState === 'loading') return;

    // If already succeeded, just re-show the popover (or re-trigger native share)
    if (shareState === 'success' && shareUrl) {
      await triggerShare(shareUrl);
      return;
    }

    setShareState('loading');
    setShareError('');
    try {
      const result = await shareRoadmap(title, { title, steps, exam_date, weeks });
      setShareUrl(result.shareUrl);
      setShareState('success');
      await triggerShare(result.shareUrl);
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Couldn't create link — try again";
      setShareError(msg);
      setShareState('error');
      // Reset to idle after 3s
      setTimeout(() => setShareState('idle'), 3000);
    }
  };

  /**
   * triggerShare — tries the native Web Share API first (Android/iOS share sheet:
   * WhatsApp, Gmail, Instagram, etc.), then falls back to clipboard popover.
   */
  const triggerShare = async (url: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Career Roadmap — CareerPilot',
          text: `Check out my AI-generated career plan: "${title}"`,
          url,
        });
        // Native share handled — no need for popover
        return;
      } catch (err: any) {
        // User cancelled or share failed — fall through to popover
        if (err?.name === 'AbortError') return; // user cancelled intentionally
      }
    }
    // Fallback: show clipboard popover (desktop / unsupported browsers)
    setShowPopover(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const el = document.createElement('input');
      el.value = shareUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="my-3 rounded-xl border dark:border-gray-700 border-violet-200 dark:border-violet-800/60 bg-gradient-to-br from-violet-50 via-white to-purple-50 dark:from-violet-950/40 dark:via-gray-800 dark:to-purple-950/30 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Accent bar */}
      <div className="h-1 bg-gradient-to-r from-violet-500 to-purple-500" />

      <div className="p-4">
        {/* Header */}
        <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-4 flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-white" />
          </span>
          {title}
        </h4>

        {/* Step list with connecting line */}
        <div className="relative ml-3">
          {/* Vertical connecting line */}
          <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-violet-400 via-purple-400 to-violet-300 dark:from-violet-600 dark:via-purple-600 dark:to-violet-700 rounded-full" />

          <div className="space-y-3">
            {steps.map((step, i) => (
              <div key={i} className="relative flex items-start gap-3 pl-1">
                {/* Dot */}
                <div
                  className={`relative z-10 w-4 h-4 rounded-full flex-shrink-0 mt-0.5 flex items-center justify-center ${
                    i === 0
                      ? 'bg-violet-500 shadow-md shadow-violet-500/30'
                      : 'bg-white dark:bg-gray-700 border-2 border-violet-400 dark:border-violet-500'
                  }`}
                >
                  {i === 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white dark:bg-gray-800" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 pb-1">
                  <p className="text-sm text-gray-800 dark:text-gray-200 font-medium leading-snug">
                    {step.step}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-[11px] font-medium">
                      <Clock className="w-2.5 h-2.5" />
                      {step.duration}
                    </span>
                    {step.action && (
                      <span className="text-[11px] text-gray-500 dark:text-gray-400 italic">
                        → {step.action}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action buttons row */}
        <div className="mt-4 flex gap-2 flex-wrap">
          {/* "Open in Study Planner" — only shown when weekly plan data is present */}
          {hasStudyPlan && (
            <button
              onClick={openInPlanner}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white text-sm font-semibold transition-all shadow-sm shadow-violet-500/20 hover:shadow-violet-500/40"
            >
              <CalendarDays className="w-4 h-4" />
              Open in Study Planner
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </button>
          )}

          {/* Share Plan button — hidden on public read-only page */}
          {!readOnly && (
            <div className="relative" ref={popoverRef}>
              <button
                onClick={handleShare}
                disabled={shareState === 'loading'}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all border dark:border-gray-700 ${
                  shareState === 'error'
                    ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                    : shareState === 'success'
                    ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                    : 'border-violet-200 dark:border-violet-700 bg-white dark:bg-gray-800 text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-900/30 dark:bg-violet-900/30 dark:hover:bg-violet-900/20'
                }`}
              >
                {shareState === 'loading' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : shareState === 'success' ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
                {shareState === 'error' ? shareError : shareState === 'success' ? 'Link Created' : 'Share Plan'}
              </button>

              {/* Share URL Popover */}
              {showPopover && shareState === 'success' && (
                <div className="absolute bottom-full mb-2 left-0 z-50 w-72 bg-white dark:bg-gray-800 rounded-xl shadow-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-3">
                  {/* Arrow */}
                  <div className="absolute -bottom-1.5 left-4 w-3 h-3 bg-white dark:bg-gray-800 border-r dark:border-gray-700 border-b dark:border-gray-700 border-gray-200 dark:border-gray-700 rotate-45" />

                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      🔗 Shareable Link
                    </span>
                    <button
                      onClick={() => setShowPopover(false)}
                      className="text-gray-400 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <input
                      readOnly
                      value={shareUrl}
                      className="flex-1 text-xs px-2 py-1.5 rounded-lg bg-gray-50 dark:bg-gray-700 border dark:border-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 truncate focus:outline-none"
                      onClick={(e) => (e.target as HTMLInputElement).select()}
                    />
                    <button
                      onClick={handleCopy}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        copied
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : 'bg-violet-600 hover:bg-violet-700 text-white'
                      }`}
                    >
                      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>

                  <p className="text-[10px] text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-2">
                    Link expires in 90 days. No login required to view.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Disclaimer */}
        <p className="mt-3 text-[10px] text-gray-400 dark:text-gray-500 dark:text-gray-400 leading-snug">
          ℹ️ This is an AI-suggested plan and may not suit every situation. Adapt it to your pace and consult a mentor or counselor for personalized guidance.
        </p>
      </div>
    </div>
  );
};

export default RoadmapCard;
