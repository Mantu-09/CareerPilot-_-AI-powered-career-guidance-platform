import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Calendar, ExternalLink, ChevronRight, Clock, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ExamEvent, EXAM_CALENDAR } from '../data/examCalendar';

type CategoryFilter = 'all' | 'competitive' | 'school' | 'college';

const ExamCard: React.FC<{ exam: ExamEvent }> = ({ exam }) => {
  return (
    <div className="group relative bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 p-4 hover:shadow-md transition-all duration-200 border-gray-100 dark:border-gray-700">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`w-10 h-10 ${exam.color} rounded-xl flex items-center justify-center text-lg flex-shrink-0`}>
          {exam.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm leading-tight">
                  {exam.name}
                </h3>
                {exam.verificationStatus && (
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300">
                    {exam.verificationStatus}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">{exam.description}</p>
            </div>
          </div>

          {/* Schedule status */}
          <div className="flex items-start gap-1.5 mt-2">
            <Calendar size={12} className="text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium leading-snug">
              {exam.scheduleSummary || 'Check official website for current schedule'}
            </span>
          </div>

          {/* Tags + link */}
          <div className="flex items-center justify-between gap-2 mt-2.5 flex-wrap">
            <div className="flex gap-1 flex-wrap">
              {exam.tags.slice(0, 3).map(t => (
                <span key={t} className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded text-xs">
                  {t}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3">
              {exam.guideSlug && (
                <Link
                  to={`/exams/${exam.guideSlug}`}
                  className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <BookOpen size={10} /> Hub Guide
                </Link>
              )}
              {exam.website && (
                <a
                  href={exam.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Official Portal <ExternalLink size={10} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ExamCalendar: React.FC<{ defaultCategory?: CategoryFilter }> = ({ defaultCategory = 'all' }) => {
  const [filter, setFilter] = useState<CategoryFilter>(defaultCategory);
  const [showAll, setShowAll] = useState(false);

  const filteredExams = filter === 'all'
    ? EXAM_CALENDAR
    : EXAM_CALENDAR.filter(e => e.category === filter);

  const displayedExams = showAll ? filteredExams : filteredExams.slice(0, 4);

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
              <h2 className="font-bold text-gray-800 dark:text-gray-100 text-base">Entrance Exam Directory</h2>
              <p className="text-xs text-gray-400">{filteredExams.length} national exams tracked</p>
            </div>
          </div>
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
            <div key="empty"
              className="text-center py-8 text-gray-400">
              <Clock size={28} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">No exams found in this category</p>
            </div>
          ) : (
            <div key={filter} className="space-y-3">
              {displayedExams.map((exam, i) => (
                <ExamCard key={exam.id} exam={exam} />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Show more */}
      {filteredExams.length > 4 && (
        <div className="px-4 pb-4">
          <button
            onClick={() => setShowAll(!showAll)}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 transition-all"
          >
            {showAll ? 'Show less' : `View all ${filteredExams.length} exams`}
            <ChevronRight size={14} className={`transition-transform ${showAll ? 'rotate-90' : ''}`} />
          </button>
        </div>
      )}
    </div>
  );
};

export default ExamCalendar;
