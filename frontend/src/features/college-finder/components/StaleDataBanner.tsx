import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Clock } from 'lucide-react';

interface StaleDataBannerProps {
  domain?: string;
  year?: number;
  customMessage?: string;
}

export const StaleDataBanner: React.FC<StaleDataBannerProps> = ({
  domain = 'counselling cutoffs',
  year = 2026,
  customMessage,
}) => {
  return (
    <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-6 rounded-r-lg shadow-xs">
      <div className="flex items-start">
        <div className="shrink-0 text-amber-500 mt-0.5">
          <Clock className="w-5 h-5" />
        </div>
        <div className="ml-3 flex-1 md:flex md:justify-between md:items-center">
          <p className="text-sm text-amber-800">
            {customMessage || (
              <>
                <span className="font-semibold text-amber-900">Official Release Verification:</span>{' '}
                {year} data is currently the latest archived government release for {domain}. 
                The {year + 1} cycle is monitored weekly for new official publications.
              </>
            )}
          </p>
          <p className="mt-2 md:mt-0 md:ml-4 text-sm shrink-0">
            <Link
              to="/colleges/data-and-methods"
              className="font-medium text-amber-800 hover:text-amber-900 underline flex items-center gap-1"
            >
              Data Sources & Methodology &rarr;
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
