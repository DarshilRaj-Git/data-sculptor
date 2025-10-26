import { useEffect, useState } from 'react';
import { getForecasts, getDatasets } from '../utils/api';
import { TrendingUp, Calendar, Target, BarChart3 } from 'lucide-react';
import Chart from '../components/Chart';

export default function Forecasts() {
  const [forecasts, setForecasts] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [forecastsRes, datasetsRes] = await Promise.all([
        getForecasts(),
        getDatasets()
      ]);
      
      setForecasts(forecastsRes.data.forecasts || []);
      setDatasets(datasetsRes.data.datasets || []);
    } catch (error) {
      console.error('Error loading forecasts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredForecasts = forecasts.filter(forecast => {
    return selectedDataset === 'all' || forecast.dataset_id === parseInt(selectedDataset);
  });

  // Group forecasts by category
  const forecastsByCategory = filteredForecasts.reduce((acc, forecast) => {
    const cat = forecast.category;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(forecast);
    return acc;
  }, {});

  // Prepare chart data
  const prepareChartData = (categoryForecasts) => {
    return {
      labels: categoryForecasts.map(f => f.period),
      datasets: [{
        label: 'Predicted Value',
        data: categoryForecasts.map(f => f.predicted_value),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4
      }]
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading forecasts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Forecasts</h1>
        <p className="text-gray-600 dark:text-gray-400">
          AI-powered predictions and trend analysis for your business data
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <TrendingUp size={24} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Forecasts</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {filteredForecasts.length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Target size={24} className="text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Categories</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {Object.keys(forecastsByCategory).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <BarChart3 size={24} className="text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Confidence</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {filteredForecasts.length > 0
                  ? Math.round(filteredForecasts.reduce((sum, f) => sum + (f.confidence || 0), 0) / filteredForecasts.length)
                  : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="card">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Filter by Dataset
        </label>
        <select
          value={selectedDataset}
          onChange={(e) => setSelectedDataset(e.target.value)}
          className="input max-w-md"
        >
          <option value="all">All Datasets</option>
          {datasets.map((dataset) => (
            <option key={dataset.id} value={dataset.id}>
              {dataset.name}
            </option>
          ))}
        </select>
      </div>

      {/* Forecasts Display */}
      {filteredForecasts.length === 0 ? (
        <div className="card text-center py-12">
          <TrendingUp size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Forecasts Available
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Upload data with time-series information to generate forecasts
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(forecastsByCategory).map(([category, categoryForecasts]) => (
            <div key={category} className="card">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {category}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {categoryForecasts.length} prediction{categoryForecasts.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={20} className="text-gray-400" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {categoryForecasts[0]?.dataset_name || 'Dataset'}
                  </span>
                </div>
              </div>

              {/* Chart */}
              {categoryForecasts.filter(f => !f.category.includes('_MA')).length > 0 && (
                <div className="h-64 mb-6">
                  <Chart
                    type="line"
                    data={prepareChartData(categoryForecasts.filter(f => !f.category.includes('_MA')))}
                    title={`${category} Forecast Trend`}
                  />
                </div>
              )}

              {/* Forecast Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {categoryForecasts.map((forecast) => (
                  <div
                    key={forecast.id}
                    className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-primary-600" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {forecast.period}
                        </span>
                      </div>
                      <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                        (forecast.confidence || 0) >= 70
                          ? 'bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200'
                          : (forecast.confidence || 0) >= 50
                          ? 'bg-yellow-200 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200'
                          : 'bg-orange-200 text-orange-800 dark:bg-orange-800 dark:text-orange-200'
                      }`}>
                        {Math.round(forecast.confidence || 0)}% confidence
                      </span>
                    </div>
                    
                    <div className="mt-3">
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {typeof forecast.predicted_value === 'number'
                          ? forecast.predicted_value.toLocaleString('en-US', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })
                          : forecast.predicted_value}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        Predicted Value
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info Box */}
      <div className="card bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <h3 className="text-lg font-semibold mb-3 text-blue-900 dark:text-blue-100">
          About Forecasts
        </h3>
        <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>Forecasts are generated using linear regression and moving average algorithms</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>Confidence scores indicate prediction reliability based on data patterns</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>More historical data typically results in more accurate predictions</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
