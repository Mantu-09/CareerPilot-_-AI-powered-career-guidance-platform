import React from 'react';
import { CheckCircle2, Clock, CalendarDays, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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
}

const RoadmapCard: React.FC<RoadmapCardProps> = ({ title, steps, exam_date, weeks }) => {
  const navigate = useNavigate();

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

  return (
    <div className="my-3 rounded-xl border border-violet-200 dark:border-violet-800/60 bg-gradient-to-br from-violet-50 via-white to-purple-50 dark:from-violet-950/40 dark:via-gray-800 dark:to-purple-950/30 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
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
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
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

        {/* "Open in Study Planner" button — only shown when weekly plan data is present */}
        {hasStudyPlan && (
          <button
            onClick={openInPlanner}
            className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white text-sm font-semibold transition-all shadow-sm shadow-violet-500/20 hover:shadow-violet-500/40"
          >
            <CalendarDays className="w-4 h-4" />
            Open in Study Planner
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </button>
        )}
      </div>
    </div>
  );
};

export default RoadmapCard;
