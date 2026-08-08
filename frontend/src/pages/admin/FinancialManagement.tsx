import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  TrendingUp,
  Download,
  Search,
  Eye,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Users,
  IndianRupee
} from 'lucide-react';

interface Transaction {
  id: string;
  transactionId: string;
  type: 'subscription' | 'session_booking' | 'refund' | 'payout';
  amount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  user: {
    id: string;
    name: string;
    email: string;
  };
  description: string;
  paymentMethod: string;
  createdAt: string;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  duration: string;
  activeSubscribers: number;
  revenue: number;
  status: 'active' | 'inactive';
}

const FinancialManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'subscriptions' | 'payouts'>('overview');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionPlan[]>([]);
  const [, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');  const stats = {
    totalRevenue: 2456000,
    monthlyRevenue: 345000,
    revenueGrowth: 12.5,
    pendingPayouts: 85000,
    totalTransactions: 1234,
    activeSubscriptions: 456
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with real API call
      // const response = await fetch(`${API_BASE_URL}/api/admin/financial/transactions`);
      // const data = await response.json();
      // if (data.success) { setTransactions(data.transactions); setSubscriptions(data.subscriptions); }
      setTransactions([]);
      setSubscriptions([]);
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setTransactions([]);
      setSubscriptions([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300';
      case 'pending': return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300';
      case 'failed': return 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300';
      case 'refunded': return 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'subscription': return 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300';
      case 'session_booking': return 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300';
      case 'refund': return 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300';
      case 'payout': return 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.transactionId.toLowerCase().includes(search.toLowerCase()) ||
                         t.user.name.toLowerCase().includes(search.toLowerCase()) ||
                         t.description.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesType = typeFilter === 'all' || t.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'transactions', label: 'Transactions' },
    { id: 'subscriptions', label: 'Subscriptions' },
    { id: 'payouts', label: 'Payouts' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Financial Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Monitor revenue, transactions, and payouts</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-5 text-white"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-white dark:bg-gray-800/20 rounded-lg flex items-center justify-center">
              <IndianRupee className="w-5 h-5" />
            </div>
            <span className="flex items-center gap-1 text-sm bg-white dark:bg-gray-800/20 px-2 py-1 rounded-full">
              <ArrowUpRight className="w-3 h-3" />
              {stats.revenueGrowth}%
            </span>
          </div>
          <p className="text-sm text-green-100">Total Revenue</p>
          <p className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Monthly Revenue</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(stats.monthlyRevenue)}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/40 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Active Subscriptions</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.activeSubscriptions}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/40 rounded-lg flex items-center justify-center">
              <Wallet className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Pending Payouts</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(stats.pendingPayouts)}</p>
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
                className={`px-6 py-4 text-sm font-medium border-b dark:border-gray-700-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Chart Placeholder */}
              <div className="border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Revenue Trend</h3>
                <div className="h-64 flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <p className="text-gray-400">Revenue chart will be displayed here</p>
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Transactions</h3>
                <div className="space-y-3">
                  {transactions.slice(0, 5).map(t => (
                    <div key={t.id} className="flex items-center justify-between py-2 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          t.type === 'refund' || t.type === 'payout' ? 'bg-red-100 dark:bg-red-900/40' : 'bg-green-100 dark:bg-green-900/40'
                        }`}>
                          {t.type === 'refund' || t.type === 'payout' ? (
                            <ArrowDownRight className={`w-4 h-4 ${t.type === 'refund' ? 'text-red-600 dark:text-red-400' : 'text-purple-600 dark:text-purple-400'}`} />
                          ) : (
                            <ArrowUpRight className="w-4 h-4 text-green-600 dark:text-green-400" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{t.user.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{t.description}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-medium ${
                          t.type === 'refund' || t.type === 'payout' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                        }`}>
                          {t.type === 'refund' || t.type === 'payout' ? '-' : '+'}
                          {formatCurrency(t.amount)}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">{t.createdAt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="p-6">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by ID, name, or description..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                title="Filter by type"
                aria-label="Filter by type"
              >
                <option value="all">All Types</option>
                <option value="subscription">Subscription</option>
                <option value="session_booking">Session Booking</option>
                <option value="refund">Refund</option>
                <option value="payout">Payout</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                title="Filter by status"
                aria-label="Filter by status"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>

            {/* Transactions Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Transaction</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">User</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Amount</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredTransactions.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900">
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{t.transactionId}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{t.paymentMethod}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-gray-900 dark:text-white">{t.user.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{t.user.email}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(t.type)}`}>
                          {t.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`font-medium ${
                          t.type === 'refund' || t.type === 'payout' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                        }`}>
                          {t.type === 'refund' || t.type === 'payout' ? '-' : '+'}
                          {formatCurrency(t.amount)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(t.status)}`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">{t.createdAt}</td>
                      <td className="px-4 py-4">
                        <button className="p-2 text-gray-400 hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400 rounded-lg" title="View Details">
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Subscriptions Tab */}
        {activeTab === 'subscriptions' && (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subscriptions.map(plan => (
                <div key={plan.id} className="border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl p-5 hover:border-primary-300 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{plan.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{plan.duration}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      plan.status === 'active' ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                    }`}>
                      {plan.status}
                    </span>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(plan.price)}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{plan.activeSubscribers} subscribers</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500 dark:text-gray-400">Revenue</p>
                      <p className="font-semibold text-green-600 dark:text-green-400">{formatCurrency(plan.revenue)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payouts Tab */}
        {activeTab === 'payouts' && (
          <div className="p-6">
            <div className="mb-6 p-4 bg-orange-50 dark:bg-orange-900/30 border dark:border-gray-700 border-orange-200 dark:border-orange-800 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/40 rounded-lg flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="font-medium text-orange-900 dark:text-orange-200">Pending Payouts</p>
                  <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{formatCurrency(stats.pendingPayouts)}</p>
                </div>
                <button className="ml-auto px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
                  Process All Payouts
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {transactions.filter(t => t.type === 'payout').map(payout => (
                <div key={payout.id} className="flex items-center justify-between p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/40 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{payout.user.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{payout.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(payout.amount)}</span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(payout.status)}`}>
                      {payout.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinancialManagement;
