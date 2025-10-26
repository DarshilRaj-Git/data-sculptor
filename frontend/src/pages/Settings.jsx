import { Settings as SettingsIcon, Moon, Sun, Palette, Wifi, WifiOff, Database } from 'lucide-react';

export default function Settings({ darkMode, toggleDarkMode, theme, changeTheme }) {
  const themes = [
    { id: 'corporate', name: 'Corporate', colors: 'from-blue-600 to-blue-700' },
    { id: 'vibrant', name: 'Vibrant', colors: 'from-purple-600 to-pink-600' },
    { id: 'dark', name: 'Dark', colors: 'from-gray-800 to-gray-900' }
  ];

  const isOnline = navigator.onLine;

  const clearCache = () => {
    if (confirm('Are you sure you want to clear all cached data? This action cannot be undone.')) {
      localStorage.clear();
      alert('Cache cleared successfully! Please refresh the page.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Settings</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Customize your Data Sculptor experience
        </p>
      </div>

      {/* Appearance */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
            <Palette size={24} className="text-purple-600 dark:text-purple-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Appearance</h2>
        </div>

        {/* Dark Mode Toggle */}
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-3">
              {darkMode ? <Moon size={20} /> : <Sun size={20} />}
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {darkMode ? 'Currently enabled' : 'Currently disabled'}
                </p>
              </div>
            </div>
            <button
              onClick={toggleDarkMode}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                darkMode ? 'bg-primary-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  darkMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Theme Selection */}
          <div>
            <p className="font-medium text-gray-900 dark:text-white mb-3">Theme</p>
            <div className="grid grid-cols-3 gap-4">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => changeTheme(t.id)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    theme === t.id
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className={`h-16 rounded-lg bg-gradient-to-r ${t.colors} mb-3`}></div>
                  <p className="font-medium text-gray-900 dark:text-white">{t.name}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Offline Mode */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
            {isOnline ? <Wifi size={24} className="text-blue-600 dark:text-blue-400" /> : <WifiOff size={24} className="text-orange-600 dark:text-orange-400" />}
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Offline Mode</h2>
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Connection Status</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {isOnline ? 'Connected to the internet' : 'Working offline'}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              isOnline
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400'
            }`}>
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Data Sculptor works completely offline. All your data is stored locally and processed on your device.
          </p>
        </div>
      </div>

      {/* Data Management */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
            <Database size={24} className="text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Data Management</h2>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="font-medium text-gray-900 dark:text-white mb-2">Local Storage</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              All your data is stored locally in your browser. This includes datasets, insights, forecasts, and settings.
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-primary-600 h-2 rounded-full" style={{ width: '35%' }}></div>
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-400">35% used</span>
            </div>
          </div>

          <div className="p-4 border border-red-200 dark:border-red-800 rounded-lg bg-red-50 dark:bg-red-900/20">
            <p className="font-medium text-red-900 dark:text-red-100 mb-2">Clear All Data</p>
            <p className="text-sm text-red-800 dark:text-red-200 mb-3">
              This will remove all datasets, insights, forecasts, and settings. This action cannot be undone.
            </p>
            <button
              onClick={clearCache}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Clear All Data
            </button>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <SettingsIcon size={24} className="text-gray-600 dark:text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">About</h2>
        </div>

        <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex justify-between">
            <span>Version</span>
            <span className="font-medium text-gray-900 dark:text-white">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span>Build</span>
            <span className="font-medium text-gray-900 dark:text-white">2025.10.26</span>
          </div>
          <div className="flex justify-between">
            <span>Platform</span>
            <span className="font-medium text-gray-900 dark:text-white">Web + Desktop</span>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-sm text-blue-900 dark:text-blue-100">
            <strong>Data Sculptor</strong> - Smart Business Analytics App
          </p>
          <p className="text-sm text-blue-800 dark:text-blue-200 mt-2">
            Transform your raw data into actionable insights with AI-powered analysis, forecasting, and reporting.
          </p>
        </div>
      </div>
    </div>
  );
}
