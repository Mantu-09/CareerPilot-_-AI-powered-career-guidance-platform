import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, ExternalLink, ChevronRight, Bell, Clock } from 'lucide-react';
import { ExamEvent, daysUntil, getUpcomingExams } from '../data/examCalendar';

type CategoryFilter = 'all' | 'competitive' | 'school' | 'college';

const UrgencyBadge: React.FC<{ days: number }> = ({ days }) => {
  if (days < 0) return <span className="text-xs text-gray-400">Past</span>;
  if (days === 0) return <span className="px-2 py-0.5 bg-red-500 text-white rounded-full text-xs font-bold animate-pulse">TODAY</span>;
  if (days <= 7) return <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 dark:bg-red-900/40 dark:text-red-300 rounded-full text-xs font-bold">{days}d left</span>;
  if (days <= 30) return <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 dark:bg-amber-900/40 dark:text-amber-300 rounded-full text-xs font-medium">{days}d</span>;
  return <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 dark:bg-gray-800 rounded-full text-xs">{days}d</span>;
};

const ExamCard: React.FC<{ exam: ExamEvent }> = ({ exam }) => {
  const days = daysUntil(exam.date);
  const isPast = days < 0;
  const isUrgent = days >= 0 && days <= 30;

  const formatDate = (d: string) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group relative bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 p-4 hover:shadow-md transition-all duration-200 ${
        isPast ? 'opacity-50 border-gray-100 dark:border-gray-800' :
        isUrgent ? 'border-red-200 dark:border-red-800/50 shadow-sm' :
        'border-gray-100 dark:border-gray-700'
      }`}
    >
      {/* Urgency glow for very close exams */}
      {days >= 0 && days <= 7 && (
        <div className="absolute inset-0 rounded-2xl bg-red-500/5 pointer-events-none" />
      )}

      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`w-10 h-10 ${exam.color} rounded-xl flex items-center justify-center text-lg flex-shrink-0`}>
          {exam.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm leading-tight">
                {exam.name}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">{exam.description}</p>
            </div>
            <UrgencyBadge days={days} />
          </div>

          {/* Date row */}
          <div className="flex items-center gap-3 mt-2">
            <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
              <Calendar size={11} />
              {formatDate(exam.date)}{exam.endDate && ` – ${formatDate(exam.endDate)}`}
            </span>
            <span className={`px-1.5 py-0.5 rounded text-xs ${
              exam.mode === 'online' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 dark:bg-blue-950/30' :
              exam.mode === 'offline' ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 dark:bg-amber-950/30' :
              'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 dark:bg-purple-950/30'
            }`}>
              {exam.mode === 'both' ? 'Online + Offline' : exam.mode.charAt(0).toUpperCase() + exam.mode.slice(1)}
            </span>
          </div>

          {/* Registration deadline */}
          {exam.registrationDeadline && daysUntil(exam.registrationDeadline) >= 0 && (
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1">
              <Bell size={10} />
              Reg. deadline: {formatDate(exam.registrationDeadline)}
            </p>
          )}

          {/* Tags + link */}
          <div className="flex items-center justify-between mt-2.5">
            <div className="flex gap-1 flex-wrap">
              {exam.tags.slice(0, 3).map(t => (
                <span key={t} className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded text-xs">
                  {t}
                </span>
              ))}
            </div>
            <a
              href={exam.website}
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
            >
              Official <ExternalLink size={10} />
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ExamCalendar: React.FC<{ defaultCategory?: CategoryFilter }> = ({ defaultCategory = 'all' }) => {
  const [filter, setFilter] = useState<CategoryFilter>(defaultCategory);
  const [showAll, setShowAll] = useState(false);
  const [nextExam, setNextExam] = useState<ExamEvent | null>(null);

  const upcomingExams = getUpcomingExams(365, filter === 'all' ? undefined : filter);
  const displayedExams = showAll ? upcomingExams : upcomingExams.slice(0, 4);

  useEffect(() => {
    const upcoming = getUpcomingExams(90);
    setNextExam(upcoming[0] || null);
  }, []);

  const categories: { key: CategoryFilter; label: string; emoji: string }[] = [
    { key: 'all', label: 'All', emoji: '📅' },
    { key: 'competitive', label: 'Competitive', emoji: '🏆' },
    { key: 'school', label: 'School', emoji: '🏫' },
    { key: 'college', label: 'College', emoji: '🎓' },
  ];

  return (
    <div className="bg-white dark:bg-gray-900 rounded-3xl border dark:border-gray-700 border-gray-100 dark:border-gray-800 overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b dark:border-gray-700 border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center">
              <Calendar size={16} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h2 className="font-bold text-gray-800 dark:text-gray-100 text-base">Exam Calendar</h2>
              <p className="text-xs text-gray-400">{upcomingExams.length} exams upcoming</p>
            </div>
          </div>
          {nextExam && (
            <div className="text-right hidden sm:block">
              <p className="text-xs text-gray-400">Next up</p>
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">{nextExam.shortName}</p>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">in {daysUntil(nextExam.date)} days</p>
            </div>
          )}
        </div>

        {/* Category filter pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {categories.map(({ key, label, emoji }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-700'
              }`}
            >
              {emoji} {label}
            </button>
          ))}
        </div>
      </div>

      {/* Exam List */}
      <div className="p-4 space-y-3 max-h-[480px] overflow-y-auto">
        <AnimatePresence mode="wait">
          {displayedExams.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="text-center py-8 text-gray-400">
              <Clock size={28} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">No upcoming exams in this category</p>
            </motion.div>
          ) : (
            <motion.div key={filter} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
              {displayedExams.map((exam, i) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Show more */}
      {upcomingExams.length > 4 && (
        <div className="px-4 pb-4">
          <button
            onClick={() => setShowAll(!showAll)}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 transition-all"
          >
            {showAll ? 'Show less' : `View all ${upcomingExams.length} exams`}
            <ChevronRight size={14} className={`transition-transform ${showAll ? 'rotate-90' : ''}`} />
          </button>
        </div>
      )}
    </div>
  );
};

export default ExamCalendar;
