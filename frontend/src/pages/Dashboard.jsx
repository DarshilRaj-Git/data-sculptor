import { useEffect, useState } from 'react';
import { getDatasets, getInsights, getAlerts } from '../utils/api';
import { TrendingUp, TrendingDown, Database, AlertTriangle, FileText, BarChart3 } from 'lucide-react';
import BusinessHealthMeter from '../components/BusinessHealthMeter';
import Chart from '../components/Chart';

export default function Dashboard({ theme }) {
  const [datasets, setDatasets] = useState([]);
  const [insights, setInsights] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({
    totalDatasets: 0,
    totalInsights: 0,
    criticalAlerts: 0,
    healthScore: 75
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [datasetsRes, insightsRes, alertsRes] = await Promise.all([
        getDatasets(),
        getInsights(),
        getAlerts()
      ]);

      setDatasets(datasetsRes.data.datasets || []);
      setInsights(insightsRes.data.insights || []);
      setAlerts(alertsRes.data.alerts || []);

      // Calculate stats
      const criticalCount = (alertsRes.data.alerts || []).filter(
        a => a.severity === 'urgent' || a.severity === 'warning'
      ).length;

      // Calculate health score
      const healthScore = calculateHealthScore(
        insightsRes.data.insights || [],
        alertsRes.data.alerts || []
      );

      setStats({
        totalDatasets: datasetsRes.data.datasets?.length || 0,
        totalInsights: insightsRes.data.insights?.length || 0,
        criticalAlerts: criticalCount,
        healthScore
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateHealthScore = (insights, alerts) => {
    let score = 100;
    
    // Deduct for critical alerts
    const urgentAlerts = alerts.filter(a => a.severity === 'urgent').length;
    const warningAlerts = alerts.filter(a => a.severity === 'warning').length;
    
    score -= urgentAlerts * 15;
    score -= warningAlerts * 5;
    
    // Bonus for positive insights
    const goodInsights = insights.filter(i => i.severity === 'info' || i.type === 'performance').length;
    score += Math.min(goodInsights * 2, 20);
    
    return Math.max(0, Math.min(100, score));
  };

  const StatCard = ({ title, value, icon: Icon, trend, color }) => (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{value}</h3>
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Welcome to Data Sculptor</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Your smart business analytics dashboard - transforming data into actionable insights
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Datasets"
          value={stats.totalDatasets}
          icon={Database}
          color="bg-blue-500"
        />
        <StatCard
          title="AI Insights"
          value={stats.totalInsights}
          icon={BarChart3}
          color="bg-purple-500"
        />
        <StatCard
          title="Critical Alerts"
          value={stats.criticalAlerts}
          icon={AlertTriangle}
          color="bg-orange-500"
        />
        <StatCard
          title="Reports Generated"
          value={datasets.length * 2}
          icon={FileText}
          color="bg-green-500"
        />
      </div>

      {/* Business Health Meter */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <BusinessHealthMeter score={stats.healthScore} />
        </div>

        {/* Recent Insights */}
        <div className="lg:col-span-2 card">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Recent Insights</h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {insights.slice(0, 5).map((insight, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg border-l-4 ${
                  insight.severity === 'high' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
                  insight.severity === 'medium' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' :
                  'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                        {insight.type}
                      </span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${
                        insight.severity === 'high' ? 'bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200' :
                        insight.severity === 'medium' ? 'bg-yellow-200 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200' :
                        'bg-blue-200 text-blue-800 dark:bg-blue-800 dark:text-blue-200'
                      }`}>
                        {insight.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-800 dark:text-gray-200">{insight.message}</p>
                  </div>
                </div>
              </div>
            ))}
            {insights.length === 0 && (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <p>No insights yet. Upload data to get started!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Active Alerts</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {alerts.slice(0, 6).map((alert, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-lg ${
                alert.severity === 'urgent' ? 'bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700' :
                alert.severity === 'warning' ? 'bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700' :
                alert.severity === 'good' ? 'bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700' :
                'bg-blue-100 dark:bg-blue-900/30 border border-blue-300 dark:border-blue-700'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full ${
                  alert.severity === 'urgent' ? 'bg-red-500' :
                  alert.severity === 'warning' ? 'bg-yellow-500' :
                  alert.severity === 'good' ? 'bg-green-500' :
                  'bg-blue-500'
                }`}>
                  <AlertTriangle size={16} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase mb-1">
                    {alert.alert_type}
                  </p>
                  <p className="text-sm text-gray-800 dark:text-gray-200 break-words">
                    {alert.message}
                  </p>
                </div>
              </div>
            </div>
          ))}
          {alerts.length === 0 && (
            <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
              <p>No active alerts. Your data is looking good!</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a href="/upload" className="card hover:scale-105 transform transition-all cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
              <Database size={24} className="text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Upload New Data</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">Import CSV or Excel files</p>
            </div>
          </div>
        </a>

        <a href="/chat" className="card hover:scale-105 transform transition-all cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <BarChart3 size={24} className="text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Chat with Data</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">Ask questions about your data</p>
            </div>
          </div>
        </a>

        <a href="/reports" className="card hover:scale-105 transform transition-all cursor-pointer">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <FileText size={24} className="text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">Generate Report</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">Export PDF or Excel</p>
            </div>
          </div>
        </a>
      </div>
    </div>
  );
}
