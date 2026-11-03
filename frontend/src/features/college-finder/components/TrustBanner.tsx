import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface TrustBannerProps {
  className?: string;
  compact?: boolean;
}

export const TrustBanner: React.FC<TrustBannerProps> = ({ className = '', compact = false }) => {
  return (
    <div
      role="note"
      aria-label="AI Verification Disclaimer"
      className={`flex items-center gap-2 rounded-xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/90 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 ${
        compact ? 'p-2 text-xs' : 'p-3 text-xs sm:text-sm'
      } ${className}`}
    >
      <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
      <p className="leading-snug font-medium">
        <span className="font-bold">Trust &amp; Accuracy:</span> AI can make mistakes. Verify fees and cutoffs on the official college website.
      </p>
    </div>
  );
};
