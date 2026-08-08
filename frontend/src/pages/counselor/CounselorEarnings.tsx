import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,  Calendar,
  Download,  CreditCard,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,  FileText,
  ChevronRight
} from 'lucide-react';

interface Earning {
  id: string;
  type: 'session' | 'consultation' | 'assessment' | 'package' | 'refund' | 'bonus';
  description: string;
  clientName?: string;
  grossAmount: number;
  platformFee: number;
  netAmount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  paidAt?: string;
}

const CounselorEarnings: React.FC = () => {
  const [earnings, setEarnings] = useState<Earning[]>([]);
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Empty state - data will come from API
    setEarnings([]);
    setLoading(false);
  }, []);

  const stats = {
    totalEarnings: 0,
    thisMonth: 0,
    pending: 0,
    sessions: 0,
    growth: 0
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300';
      case 'processing':
        return 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300';
      case 'pending':
        return 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300';
      case 'failed':
        return 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'session':
        return <CheckCircle className="w-5 h-5 text-teal-500" />;
      case 'consultation':
        return <Clock className="w-5 h-5 text-blue-500" />;
      case 'assessment':
        return <FileText className="w-5 h-5 text-purple-500" />;
      case 'package':
        return <CreditCard className="w-5 h-5 text-cyan-500" />;
      case 'bonus':
        return <DollarSign className="w-5 h-5 text-green-500" />;
      case 'refund':
        return <ArrowDownRight className="w-5 h-5 text-red-500" />;
      default:
        return <DollarSign className="w-5 h-5 text-gray-500 dark:text-gray-400" />;
    }
  };

  const filteredEarnings = earnings.filter(e => {
    if (filterStatus === 'all') return true;
    return e.status === filterStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-500 border-t dark:border-gray-700-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Earnings</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Track your income and payment history</p>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
            <Download className="w-5 h-5 mr-2" />
            Export
          </button>
          <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg hover:shadow-lg dark:shadow-gray-900/30 transition-shadow">
            <Wallet className="w-5 h-5 mr-2" />
            Withdraw
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            </div>
            <span className="text-green-500 text-sm font-medium flex items-center">
              <TrendingUp className="w-4 h-4 mr-1" />
              +{stats.growth}%
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">₹{stats.totalEarnings.toLocaleString()}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Total Earnings</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg flex items-center justify-center">
              <ArrowUpRight className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">This month</span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">₹{stats.thisMonth.toLocaleString()}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Monthly Revenue</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/40 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">₹{stats.pending.toLocaleString()}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Pending Payout</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-900/40 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{stats.sessions}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Sessions This Month</p>
          </div>
        </div>
      </div>

      {/* Chart Placeholder */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">Earnings Overview</h2>
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            {(['week', 'month', 'year'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
                  period === p ? 'bg-white dark:bg-gray-800 shadow-sm text-teal-600 dark:text-teal-400' : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="h-64 flex items-center justify-center bg-gradient-to-br from-teal-50 to-cyan-50 rounded-lg">
          <div className="text-center">
            <TrendingUp className="w-12 h-12 text-teal-300 mx-auto mb-2" />
            <p className="text-gray-500 dark:text-gray-400">Earnings chart visualization</p>
          </div>
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
        <div className="p-5 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="font-semibold text-gray-800 dark:text-gray-100">Transaction History</h2>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          >
            <option value="all">All Transactions</option>
            <option value="completed">Completed</option>
            <option value="processing">Processing</option>
            <option value="pending">Pending</option>
          </select>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {filteredEarnings.map((earning) => (
            <div
              key={earning.id}
              className="p-5 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                  {getTypeIcon(earning.type)}
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">{earning.description}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    {earning.clientName && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">{earning.clientName}</span>
                    )}
                    <span className="text-sm text-gray-400">•</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(earning.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-lg font-semibold ${
                  earning.netAmount >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                }`}>
                  {earning.netAmount >= 0 ? '+' : ''}₹{Math.abs(earning.netAmount).toLocaleString()}
                </p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(earning.status)}`}>
                  {earning.status}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <button className="w-full text-center text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 dark:text-teal-300 font-medium text-sm flex items-center justify-center">
            View All Transactions
            <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Payout Settings</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">Bank Transfer</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">HDFC Bank ****4521</p>
                </div>
              </div>
              <span className="px-2 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-xs rounded-full">Primary</span>
            </div>
            <button className="w-full py-2 border dark:border-gray-700 border-dashed border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
              + Add Payment Method
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-5">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Payout Schedule</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">Payout frequency</span>
              <select className="px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg">
                <option value="weekly">Weekly</option>
                <option value="biweekly" selected>Bi-weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">Minimum payout</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">₹500</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">Next payout</span>
              <span className="font-medium text-teal-600 dark:text-teal-400">Jan 25, 2024</span>
            </div>
            <div className="pt-4 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Available for withdrawal</span>
                <span className="text-xl font-bold text-gray-800 dark:text-gray-100">₹{stats.pending.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CounselorEarnings;
