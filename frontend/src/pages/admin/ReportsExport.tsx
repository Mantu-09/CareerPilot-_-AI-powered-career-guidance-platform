import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Download,
  Calendar,
  Users,
  GraduationCap,
  TrendingUp,
  DollarSign,
  Clock,
  Filter,
  Table,
  FileSpreadsheet,
  FilePlus,
  RefreshCw,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: React.ElementType;
  format: string[];
  lastGenerated?: string;
}

interface ScheduledReport {
  id: string;
  name: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  nextRun: string;
  recipients: string[];
  status: 'active' | 'paused';
}

const ReportsExport: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'generate' | 'scheduled' | 'history'>('generate');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [generatingReport, setGeneratingReport] = useState<string | null>(null);

  const reportTemplates: ReportTemplate[] = [
    {
      id: '1',
      name: 'User Analytics Report',
      description: 'Comprehensive report on user registrations, activity, and engagement metrics',
      category: 'users',
      icon: Users,
      format: ['PDF', 'Excel', 'CSV'],
      lastGenerated: '2024-12-01'
    },
    {
      id: '2',
      name: 'Assessment Results Summary',
      description: 'Summary of all career assessments taken including scores and recommendations',
      category: 'assessments',
      icon: FileText,
      format: ['PDF', 'Excel'],
      lastGenerated: '2024-11-28'
    },
    {
      id: '3',
      name: 'Counselor Performance Report',
      description: 'Performance metrics for counselors including sessions, ratings, and earnings',
      category: 'counselors',
      icon: GraduationCap,
      format: ['PDF', 'Excel', 'CSV'],
      lastGenerated: '2024-11-25'
    },
    {
      id: '4',
      name: 'Revenue & Transactions Report',
      description: 'Financial report including subscriptions, bookings, and payment status',
      category: 'finance',
      icon: DollarSign,
      format: ['PDF', 'Excel'],
      lastGenerated: '2024-12-01'
    },
    {
      id: '5',
      name: 'College Engagement Report',
      description: 'Metrics on college page views, applications, and student interest',
      category: 'colleges',
      icon: GraduationCap,
      format: ['PDF', 'Excel', 'CSV']
    },
    {
      id: '6',
      name: 'Career Interest Trends',
      description: 'Analysis of popular career paths and trending interests among students',
      category: 'careers',
      icon: TrendingUp,
      format: ['PDF', 'Excel']
    },
    {
      id: '7',
      name: 'Session Booking Analytics',
      description: 'Report on counseling session bookings, cancellations, and completion rates',
      category: 'bookings',
      icon: Calendar,
      format: ['PDF', 'Excel', 'CSV']
    },
    {
      id: '8',
      name: 'Support Ticket Summary',
      description: 'Overview of support tickets including resolution times and categories',
      category: 'support',
      icon: AlertCircle,
      format: ['PDF', 'Excel']
    }
  ];

  const scheduledReports: ScheduledReport[] = [
    {
      id: '1',
      name: 'Daily User Activity Report',
      frequency: 'daily',
      nextRun: '2024-12-02 06:00 AM',
      recipients: ['admin@careerpilot.com'],
      status: 'active'
    },
    {
      id: '2',
      name: 'Weekly Revenue Summary',
      frequency: 'weekly',
      nextRun: '2024-12-08 08:00 AM',
      recipients: ['admin@careerpilot.com', 'finance@careerpilot.com'],
      status: 'active'
    },
    {
      id: '3',
      name: 'Monthly Performance Review',
      frequency: 'monthly',
      nextRun: '2025-01-01 09:00 AM',
      recipients: ['admin@careerpilot.com'],
      status: 'paused'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Reports' },
    { id: 'users', name: 'User Reports' },
    { id: 'assessments', name: 'Assessment Reports' },
    { id: 'counselors', name: 'Counselor Reports' },
    { id: 'finance', name: 'Financial Reports' },
    { id: 'colleges', name: 'College Reports' },
    { id: 'careers', name: 'Career Reports' },
    { id: 'bookings', name: 'Booking Reports' },
    { id: 'support', name: 'Support Reports' }
  ];

  const handleGenerateReport = async (reportId: string, format: string) => {
    setGeneratingReport(reportId);
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    setGeneratingReport(null);
    // In real implementation, trigger download
    alert(`Report generated successfully in ${format} format!`);
  };

  const filteredReports = selectedCategory === 'all' 
    ? reportTemplates 
    : reportTemplates.filter(r => r.category === selectedCategory);

  const tabs = [
    { id: 'generate', label: 'Generate Reports', icon: FileText },
    { id: 'scheduled', label: 'Scheduled Reports', icon: Clock },
    { id: 'history', label: 'Report History', icon: Table }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports & Export Center</h1>
          <p className="text-gray-600 dark:text-gray-400">Generate, schedule, and export platform reports</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700">
          <FilePlus className="w-4 h-4" />
          Create Custom Report
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Reports Generated</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">156</p>
              <p className="text-xs text-green-600 dark:text-green-400">This month</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Scheduled Reports</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{scheduledReports.filter(r => r.status === 'active').length}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Active schedules</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Data Exports</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">48</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">This week</p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/40 rounded-xl flex items-center justify-center">
              <Download className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Report Templates</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{reportTemplates.length}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Available</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/40 rounded-xl flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="border-b dark:border-gray-700 border-gray-200 dark:border-gray-700">
          <div className="flex overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b dark:border-gray-700-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Reports Tab */}
        {activeTab === 'generate' && (
          <div className="p-6">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
                      selectedCategory === cat.id
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Date Range */}
            <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                <span className="text-sm text-gray-600 dark:text-gray-300">Date Range:</span>
              </div>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                title="Start date"
                aria-label="Start date"
              />
              <span className="text-gray-400 dark:text-gray-500 dark:text-gray-400">to</span>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                title="End date"
                aria-label="End date"
              />
            </div>

            {/* Report Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredReports.map(report => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl p-5 hover:border-primary-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
                      <report.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{report.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{report.description}</p>
                      {report.lastGenerated && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 mb-3">
                          Last generated: {report.lastGenerated}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        {report.format.map(fmt => (
                          <button
                            key={fmt}
                            onClick={() => handleGenerateReport(report.id, fmt)}
                            disabled={generatingReport === report.id}
                            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/40 dark:bg-primary-900/40 hover:text-primary-700 dark:hover:text-primary-300 dark:text-primary-300 transition-colors disabled:opacity-50"
                          >
                            {generatingReport === report.id ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Download className="w-3 h-3" />
                            )}
                            {fmt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Scheduled Reports Tab */}
        {activeTab === 'scheduled' && (
          <div className="p-6">
            <div className="space-y-4">
              {scheduledReports.map(report => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl hover:border-gray-300 dark:border-gray-600"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      report.status === 'active' ? 'bg-green-100 dark:bg-green-900/40' : 'bg-gray-100 dark:bg-gray-800'
                    }`}>
                      <Clock className={`w-5 h-5 ${
                        report.status === 'active' ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'
                      }`} />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">{report.name}</h3>
                      <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                        <span className="capitalize">{report.frequency}</span>
                        <span>•</span>
                        <span>Next: {report.nextRun}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      report.status === 'active' 
                        ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' 
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                    }`}>
                      {report.status}
                    </span>
                    <button className="p-2 text-gray-400 hover:text-gray-600 dark:text-gray-300 rounded-lg" title="Filter options" aria-label="Filter options">
                      <Filter className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button className="mt-6 w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-gray-500 dark:text-gray-400 hover:border-primary-300 hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400 transition-colors">
              + Schedule New Report
            </button>
          </div>
        )}

        {/* Report History Tab */}
        {activeTab === 'history' && (
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Report</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Generated By</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Format</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {[
                    { name: 'User Analytics Report', by: 'Admin', date: '2024-12-01 10:30 AM', format: 'PDF', status: 'completed' },
                    { name: 'Revenue Report', by: 'Admin', date: '2024-12-01 09:15 AM', format: 'Excel', status: 'completed' },
                    { name: 'Counselor Performance', by: 'System', date: '2024-11-30 06:00 AM', format: 'PDF', status: 'completed' },
                    { name: 'Weekly Summary', by: 'System', date: '2024-11-30 08:00 AM', format: 'PDF', status: 'failed' },
                  ].map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900">
                      <td className="px-4 py-4 font-medium text-gray-900 dark:text-white">{item.name}</td>
                      <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{item.by}</td>
                      <td className="px-4 py-4 text-gray-600 dark:text-gray-400">{item.date}</td>
                      <td className="px-4 py-4">
                        <span className="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded">
                          {item.format}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`flex items-center gap-1 text-sm ${
                          item.status === 'completed' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                        }`}>
                          {item.status === 'completed' ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : (
                            <AlertCircle className="w-4 h-4" />
                          )}
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        {item.status === 'completed' && (
                          <button className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 dark:text-primary-300" title="Download report" aria-label="Download report">
                            <Download className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsExport;
