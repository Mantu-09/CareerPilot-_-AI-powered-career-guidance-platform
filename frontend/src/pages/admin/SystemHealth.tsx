import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Server,
  Database,
  Cpu,
  HardDrive,
  RefreshCcw,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Activity,
  Zap,
  MemoryStick
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';

interface ServiceStatus {
  name: string;
  status: 'healthy' | 'degraded' | 'down';
  uptime: string;
  responseTime: number;
  lastChecked: string;
  port: number;
  version?: string;
}

interface SystemMetrics {
  cpu: {
    usage: number;
    cores: number;
  };
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  disk: {
    used: number;
    total: number;
    percentage: number;
  };
  database: {
    connections: number;
    maxConnections: number;
    queryTime: number;
  };
}

const SystemHealth: React.FC = () => {
  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    fetchSystemHealth();
    
    let interval: ReturnType<typeof setTimeout>;
    if (autoRefresh) {
      interval = setInterval(fetchSystemHealth, 30000); // Refresh every 30 seconds
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh]);

  const fetchSystemHealth = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/v1/admin/system/health`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        setServices(data.data.services);
        setMetrics(data.data.metrics);
      } else {
        // No data available
        setEmptyState();
      }
    } catch (err) {
      console.error('Failed to fetch system health:', err);
      setEmptyState();
    } finally {
      setLoading(false);
    }
  };

  const setEmptyState = () => {
    setServices([]);
    setMetrics({
      cpu: { usage: 0, cores: 0 },
      memory: { used: 0, total: 0, percentage: 0 },
      disk: { used: 0, total: 0, percentage: 0 },
      database: { connections: 0, maxConnections: 0, queryTime: 0 }
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="text-green-500" size={20} />;
      case 'degraded': return <AlertTriangle className="text-yellow-500" size={20} />;
      case 'down': return <XCircle className="text-red-500" size={20} />;
      default: return <Activity className="text-gray-500 dark:text-gray-400" size={20} />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300';
      case 'degraded': return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300';
      case 'down': return 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100';
    }
  };

  const getResponseTimeColor = (ms: number) => {
    if (ms < 100) return 'text-green-600 dark:text-green-400';
    if (ms < 300) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const overallHealth = services.length > 0
    ? services.every(s => s.status === 'healthy')
      ? 'All Systems Operational'
      : services.some(s => s.status === 'down')
        ? 'Service Outage Detected'
        : 'Degraded Performance'
    : 'Loading...';

  const overallHealthColor = services.length > 0
    ? services.every(s => s.status === 'healthy')
      ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800'
      : services.some(s => s.status === 'down')
        ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800'
        : 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800'
    : 'text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">System Health</h1>
          <p className="text-gray-500 dark:text-gray-400">Monitor services and infrastructure</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="w-4 h-4 text-primary-600 dark:text-primary-400 rounded"
            />
            Auto-refresh (30s)
          </label>
          <button
            onClick={fetchSystemHealth}
            disabled={loading}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCcw size={18} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Overall Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-6 rounded-xl border-2 ${overallHealthColor}`}
      >
        <div className="flex items-center gap-4">
          {services.every(s => s.status === 'healthy') ? (
            <CheckCircle size={32} />
          ) : services.some(s => s.status === 'down') ? (
            <XCircle size={32} />
          ) : (
            <AlertTriangle size={32} />
          )}
          <div>
            <h2 className="text-xl font-bold">{overallHealth}</h2>
            <p className="text-sm opacity-75">
              {services.filter(s => s.status === 'healthy').length} of {services.length} services healthy
            </p>
          </div>
          <div className="ml-auto text-right text-sm opacity-75">
            <p>Last checked</p>
            <p>{new Date().toLocaleTimeString()}</p>
          </div>
        </div>
      </motion.div>

      {/* System Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                <Cpu size={24} className="text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">CPU Usage</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{metrics.cpu.usage}%</p>
              </div>
            </div>
            <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${metrics.cpu.usage}%` }}
                className={`h-full rounded-full ${
                  metrics.cpu.usage < 60 ? 'bg-green-500' :
                  metrics.cpu.usage < 80 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{metrics.cpu.cores} cores available</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/40 rounded-lg">
                <MemoryStick size={24} className="text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Memory</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{metrics.memory.percentage.toFixed(1)}%</p>
              </div>
            </div>
            <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${metrics.memory.percentage}%` }}
                className={`h-full rounded-full ${
                  metrics.memory.percentage < 60 ? 'bg-green-500' :
                  metrics.memory.percentage < 80 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{metrics.memory.used}GB / {metrics.memory.total}GB</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-900/40 rounded-lg">
                <HardDrive size={24} className="text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Disk Usage</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{metrics.disk.percentage}%</p>
              </div>
            </div>
            <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${metrics.disk.percentage}%` }}
                className={`h-full rounded-full ${
                  metrics.disk.percentage < 60 ? 'bg-green-500' :
                  metrics.disk.percentage < 80 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{metrics.disk.used}GB / {metrics.disk.total}GB</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/40 rounded-lg">
                <Database size={24} className="text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">DB Connections</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{metrics.database.connections}</p>
              </div>
            </div>
            <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(metrics.database.connections / metrics.database.maxConnections) * 100}%` }}
                className="h-full bg-green-500 rounded-full"
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Max: {metrics.database.maxConnections} | Avg query: {metrics.database.queryTime}ms</p>
          </motion.div>
        </div>
      )}

      {/* Services Status */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
        <div className="p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Service Status</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Real-time status of all platform services</p>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b dark:border-gray-700-2 border-primary-600 mx-auto"></div>
            </div>
          ) : (
            services.map((service, index) => (
              <motion.div
                key={service.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700"
              >
                <div className="flex items-center gap-3 flex-1">
                  {getStatusIcon(service.status)}
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{service.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Port {service.port}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Response Time</p>
                    <p className={`font-medium ${getResponseTimeColor(service.responseTime)}`}>
                      {service.responseTime}ms
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Uptime</p>
                    <p className="font-medium text-gray-900 dark:text-white">{service.uptime}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Version</p>
                    <p className="font-medium text-gray-600 dark:text-gray-300">{service.version || 'N/A'}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(service.status)}`}>
                    {service.status.charAt(0).toUpperCase() + service.status.slice(1)}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 text-left">
            <Server size={24} className="text-blue-600 dark:text-blue-400 mb-2" />
            <p className="font-medium text-gray-900 dark:text-white">Restart Services</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Restart all services</p>
          </button>
          <button className="p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 text-left">
            <Database size={24} className="text-green-600 dark:text-green-400 mb-2" />
            <p className="font-medium text-gray-900 dark:text-white">Clear Cache</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Clear system cache</p>
          </button>
          <button className="p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 text-left">
            <Activity size={24} className="text-purple-600 dark:text-purple-400 mb-2" />
            <p className="font-medium text-gray-900 dark:text-white">View Logs</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Check service logs</p>
          </button>
          <button className="p-4 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 text-left">
            <Zap size={24} className="text-orange-600 dark:text-orange-400 mb-2" />
            <p className="font-medium text-gray-900 dark:text-white">Run Diagnostics</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Full system check</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SystemHealth;
