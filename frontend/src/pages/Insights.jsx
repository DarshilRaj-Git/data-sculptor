import { useEffect, useState } from 'react';
import { getInsights, getDatasets } from '../utils/api';
import { Lightbulb, TrendingUp, AlertTriangle, Info, Target } from 'lucide-react';

export default function Insights() {
  const [insights, setInsights] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [insightsRes, datasetsRes] = await Promise.all([
        getInsights(),
        getDatasets()
      ]);
      
      setInsights(insightsRes.data.insights || []);
      setDatasets(datasetsRes.data.datasets || []);
    } catch (error) {
      console.error('Error loading insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredInsights = insights.filter(insight => {
    const datasetMatch = selectedDataset === 'all' || insight.dataset_id === parseInt(selectedDataset);
    const severityMatch = filterSeverity === 'all' || insight.severity === filterSeverity;
    return datasetMatch && severityMatch;
  });

  const getInsightIcon = (type) => {
    switch (type) {
      case 'trend':
        return TrendingUp;
      case 'alert':
      case 'anomaly':
        return AlertTriangle;
      case 'recommendation':
        return Target;
      default:
        return Lightbulb;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
      case 'urgent':
        return 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-900 dark:text-red-100';
      case 'medium':
      case 'warning':
        return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-900 dark:text-yellow-100';
      case 'info':
        return 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-100';
      default:
        return 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-900 dark:text-green-100';
    }
  };

  const getSeverityBadgeColor = (severity) => {
    switch (severity) {
      case 'high':
      case 'urgent':
        return 'bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200';
      case 'medium':
      case 'warning':
        return 'bg-yellow-200 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200';
      case 'info':
        return 'bg-blue-200 text-blue-800 dark:bg-blue-800 dark:text-blue-200';
      default:
        return 'bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200';
    }
  };

  const insightsByType = filteredInsights.reduce((acc, insight) => {
    acc[insight.type] = (acc[insight.type] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">AI Insights</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Discover data-driven insights and recommendations for your business
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Lightbulb size={24} className="text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Insights</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {filteredInsights.length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 dark:bg-red-900 rounded-lg">
              <AlertTriangle size={24} className="text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">High Priority</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {filteredInsights.filter(i => i.severity === 'high').length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <TrendingUp size={24} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Trends</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {insightsByType.trend || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <Target size={24} className="text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Recommendations</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {insightsByType.recommendation || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Dataset
            </label>
            <select
              value={selectedDataset}
              onChange={(e) => setSelectedDataset(e.target.value)}
              className="input"
            >
              <option value="all">All Datasets</option>
              {datasets.map((dataset) => (
                <option key={dataset.id} value={dataset.id}>
                  {dataset.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Severity
            </label>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="input"
            >
              <option value="all">All Severities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="info">Info</option>
            </select>
          </div>
        </div>
      </div>

      {/* Insights List */}
      <div className="space-y-4">
        {filteredInsights.length === 0 ? (
          <div className="card text-center py-12">
            <Lightbulb size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No Insights Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Upload data to generate AI-powered insights for your business
            </p>
          </div>
        ) : (
          filteredInsights.map((insight) => {
            const Icon = getInsightIcon(insight.type);
            return (
              <div
                key={insight.id}
                className={`p-6 rounded-lg border-l-4 transition-all hover:shadow-lg ${getSeverityColor(insight.severity)}`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="p-3 bg-white/50 dark:bg-black/20 rounded-lg">
                      <Icon size={24} />
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-medium uppercase tracking-wide opacity-75">
                        {insight.type.replace('_', ' ')}
                      </span>
                      <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${getSeverityBadgeColor(insight.severity)}`}>
                        {insight.severity}
                      </span>
                      {insight.dataset_name && (
                        <span className="text-xs text-gray-600 dark:text-gray-400">
                          • {insight.dataset_name}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-base font-medium mb-2">
                      {insight.message}
                    </p>
                    
                    <p className="text-xs opacity-75">
                      {new Date(insight.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
