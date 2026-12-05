import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, Sparkles } from 'lucide-react';

interface FloatingAiButtonProps {
  collegeSlug?: string;
  className?: string;
}

export const FloatingAiButton: React.FC<FloatingAiButtonProps> = ({ collegeSlug, className = '' }) => {
  const targetUrl = collegeSlug
    ? `/colleges/advisor?collegeSlug=${encodeURIComponent(collegeSlug)}`
    : '/colleges/advisor';

  return (
    <Link
      to={targetUrl}
      aria-label="Ask AI College Advisor"
      className={`fixed bottom-20 right-5 z-30 flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 hover:from-indigo-500 hover:to-violet-600 text-white font-bold text-sm rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/20 group ${className}`}
      style={{
        marginBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div className="relative">
        <Bot className="w-5 h-5 group-hover:rotate-6 transition-transform" />
        <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
      </div>
      <span className="hidden sm:inline">Ask AI Advisor</span>
    </Link>
  );
};
