import React, { useState } from 'react';
import {
  DollarSign,
  TrendingUp,  Download,  CreditCard,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,  ChevronRight,
  Plus,
  Edit2,
  BanknoteIcon as Bank
} from 'lucide-react';

// Empty initial data - will be populated from API
const initialEarningsData = {
  totalEarnings: 0,
  monthlyEarnings: 0,
  pendingPayouts: 0,
  lastPayout: 0,
  lastPayoutDate: '',
  growth: 0,
};

const initialTransactions: any[] = [];

const initialMonthlyData: any[] = [];

const initialPaymentMethods: any[] = [];

const TeacherEarnings: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [earningsData] = useState(initialEarningsData);
  const [transactions] = useState(initialTransactions);
  const [monthlyData] = useState(initialMonthlyData);
  const [paymentMethods] = useState(initialPaymentMethods);

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'credit': return <ArrowUpRight className="w-5 h-5 text-green-600 dark:text-green-400" />;
      case 'debit': return <ArrowDownRight className="w-5 h-5 text-red-600 dark:text-red-400" />;
      case 'payout': return <Wallet className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />;
      default: return <DollarSign className="w-5 h-5 text-gray-600 dark:text-gray-300" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'credit': return 'text-green-600 dark:text-green-400';
      case 'debit': return 'text-red-600 dark:text-red-400';
      case 'payout': return 'text-indigo-600 dark:text-indigo-400';
      default: return 'text-gray-600 dark:text-gray-300';
    }
  };

  const maxEarning = Math.max(1, ...monthlyData.map(d => d.earnings));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Earnings</h1>
          <p className="text-gray-500 dark:text-gray-400">Track your income and manage payouts</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
            <Download size={18} />
            Export
          </button>
          <button 
            onClick={() => setShowPayoutModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            <Wallet size={18} />
            Request Payout
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-5 rounded-2xl text-white">
          <div className="flex items-center justify-between mb-3">
            <p className="text-indigo-100">Total Earnings</p>
            <div className="p-2 bg-white dark:bg-gray-800/20 rounded-lg">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-bold">₹{earningsData.totalEarnings.toLocaleString()}</p>
          <p className="text-indigo-100 text-sm mt-2">All time earnings</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-gray-500 dark:text-gray-400">This Month</p>
            <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">₹{earningsData.monthlyEarnings.toLocaleString()}</p>
          <div className="flex items-center gap-1 text-sm mt-2">
            <span className="text-green-600 dark:text-green-400">+{earningsData.growth}%</span>
            <span className="text-gray-500 dark:text-gray-400">vs last month</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-gray-500 dark:text-gray-400">Pending Payout</p>
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/40 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">₹{earningsData.pendingPayouts.toLocaleString()}</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">Available for withdrawal</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="text-gray-500 dark:text-gray-400">Last Payout</p>
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
              <CreditCard className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">₹{earningsData.lastPayout.toLocaleString()}</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
            {new Date(earningsData.lastPayoutDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Earnings Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Earnings Overview</h3>
            <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              {['week', 'month', 'year'].map((period) => (
                <button 
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-3 py-1.5 text-sm rounded-md transition-colors capitalize ${
                    selectedPeriod === period ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 shadow-sm' : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
          
          {/* Simple Bar Chart */}
          <div className="h-64 flex items-end justify-between gap-2 px-4">
            {monthlyData.map((data, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div 
                  className="w-full bg-indigo-500 rounded-t-lg transition-all duration-300 hover:bg-indigo-600"
                  style={{ 
                    height: `${(data.earnings / maxEarning) * 200}px`,
                    minHeight: '20px'
                  }}
                ></div>
                <span className="text-xs text-gray-500 dark:text-gray-400">{data.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Payment Methods</h3>
            <button 
              onClick={() => setShowAddPaymentModal(true)}
              className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 rounded-lg"
            >
              <Plus size={20} />
            </button>
          </div>
          
          <div className="space-y-3">
            {paymentMethods.map((method) => (
              <div 
                key={method.id} 
                className={`p-4 rounded-xl border-2 ${
                  method.primary ? 'border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/30' : 'border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      method.type === 'bank' ? 'bg-blue-100 dark:bg-blue-900/40' : 'bg-green-100 dark:bg-green-900/40'
                    }`}>
                      {method.type === 'bank' ? (
                        <Bank className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <CreditCard className="w-5 h-5 text-green-600 dark:text-green-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 dark:text-gray-100">{method.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{method.details}</p>
                    </div>
                  </div>
                  <button className="p-2 text-gray-400 hover:text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg">
                    <Edit2 size={16} />
                  </button>
                </div>
                {method.primary && (
                  <span className="mt-2 inline-block px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs rounded-full">
                    Primary
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
        <div className="p-5 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Recent Transactions</h3>
          <button className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200 text-sm">
            View All <ChevronRight size={16} />
          </button>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {transactions.map((transaction) => (
            <div key={transaction.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-lg ${
                  transaction.type === 'credit' ? 'bg-green-100 dark:bg-green-900/40' :
                  transaction.type === 'debit' ? 'bg-red-100 dark:bg-red-900/40' : 'bg-indigo-100 dark:bg-indigo-900/40'
                }`}>
                  {getTransactionIcon(transaction.type)}
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">{transaction.description}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(transaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-semibold ${getTransactionColor(transaction.type)}`}>
                  {transaction.type === 'debit' || transaction.type === 'payout' ? '-' : '+'}
                  ₹{transaction.amount.toLocaleString()}
                </p>
                <div className="flex items-center gap-1 text-sm">
                  {transaction.status === 'completed' ? (
                    <>
                      <CheckCircle className="w-3 h-3 text-green-500" />
                      <span className="text-green-600 dark:text-green-400">Completed</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-3 h-3 text-yellow-500" />
                      <span className="text-yellow-600 dark:text-yellow-400">Pending</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payout Modal */}
      {showPayoutModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Request Payout</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                Available balance: ₹{earningsData.pendingPayouts.toLocaleString()}
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">₹</span>
                  <input
                    type="number"
                    placeholder="0"
                    className="w-full pl-8 pr-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-lg font-semibold"
                  />
                </div>
                <button className="mt-2 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 dark:text-indigo-200">
                  Withdraw full amount
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Payment Method</label>
                <div className="space-y-2">
                  {paymentMethods.map((method) => (
                    <label key={method.id} className="flex items-center gap-3 p-3 border dark:border-gray-700 border-gray-200 dark:border-gray- dark:hover:bg-gray-700700 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                      <input
                        type="radio"
                        name="paymentMethod"
                        defaultChecked={method.primary}
                        className="text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-gray-800 dark:text-gray-100">{method.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{method.details}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl text-sm text-gray-600 dark:text-gray-400">
                <p className="font-medium text-gray-800 dark:text-gray-100 mb-1">Note:</p>
                <p>Payouts typically take 2-3 business days to process. Platform fee (10%) will be deducted.</p>
              </div>
            </div>
            <div className="p-6 border-t dark:border-gray-700 border-gray-100 flex gap-3">
              <button 
                onClick={() => setShowPayoutModal(false)}
                className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button 
                onClick={() => setShowPayoutModal(false)}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Request Payout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Payment Method Modal */}
      {showAddPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md">
            <div className="p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Add Payment Method</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Method Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button className="p-4 border-2 border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex flex-col items-center gap-2">
                    <Bank className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    <span className="font-medium text-gray-800 dark:text-gray-100">Bank Account</span>
                  </button>
                  <button className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-xl flex flex-col items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                    <CreditCard className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                    <span className="font-medium text-gray-800 dark:text-gray-100">UPI</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Account Holder Name</label>
                <input
                  type="text"
                  placeholder="Enter name as per bank records"
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Account Number</label>
                <input
                  type="text"
                  placeholder="Enter account number"
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">IFSC Code</label>
                <input
                  type="text"
                  placeholder="Enter IFSC code"
                  className="w-full px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded text-indigo-600 dark:text-indigo-400 focus:ring-indigo-500" />
                <span className="text-sm text-gray-600 dark:text-gray-300">Set as primary payment method</span>
              </label>
            </div>
            <div className="p-6 border-t dark:border-gray-700 border-gray-100 flex gap-3">
              <button 
                onClick={() => setShowAddPaymentModal(false)}
                className="flex-1 dark:hover:bg-gray-700 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button 
                onClick={() => setShowAddPaymentModal(false)}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Add Method
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherEarnings;
