import React, { useState } from 'react';
import {
  Activity,
  FileSpreadsheet,
  Search,
  Building2,
  Shield,
  Layers,
} from 'lucide-react';
import { CfDataHealthDashboard } from './CfDataHealthDashboard';
import { CfImportWizard } from './CfImportWizard';
import { CfDataEditor } from './CfDataEditor';
import { CfMatchReviewQueue } from './CfMatchReviewQueue';

export const CfAdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'import' | 'editor' | 'review'>('dashboard');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header Card */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center text-white shadow-md">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                  College Finder Administration
                </h1>
                <span className="px-2.5 py-0.5 text-xs font-bold bg-primary-100 dark:bg-primary-900/40 text-primary-800 dark:text-primary-300 rounded-full">
                  Phase 5 Admin Tools
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Data verification, bulk CSV ingestion, facts editor, and match resolution queue for AI advisor grounding.
              </p>
            </div>
          </div>

          {/* Navigation Tab Bar */}
          <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-700/60 p-1.5 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${
                activeTab === 'dashboard'
                  ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900'
              }`}
            >
              <Activity className="w-4 h-4" />
              Dashboard
            </button>

            <button
              onClick={() => setActiveTab('import')}
              className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${
                activeTab === 'import'
                  ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Bulk Import
            </button>

            <button
              onClick={() => setActiveTab('editor')}
              className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${
                activeTab === 'editor'
                  ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900'
              }`}
            >
              <Search className="w-4 h-4" />
              Data Editor
            </button>

            <button
              onClick={() => setActiveTab('review')}
              className={`px-4 py-2 rounded-lg transition flex items-center gap-2 ${
                activeTab === 'review'
                  ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900'
              }`}
            >
              <Building2 className="w-4 h-4" />
              Match Queue
            </button>
          </div>
        </div>

        {/* Tab Views */}
        {activeTab === 'dashboard' && <CfDataHealthDashboard onNavigateTab={setActiveTab} />}
        {activeTab === 'import' && <CfImportWizard />}
        {activeTab === 'editor' && <CfDataEditor />}
        {activeTab === 'review' && <CfMatchReviewQueue />}
      </div>
    </div>
  );
};

export default CfAdminPage;
