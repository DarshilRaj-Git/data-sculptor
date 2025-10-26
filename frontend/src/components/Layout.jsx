import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Upload, 
  Lightbulb, 
  TrendingUp, 
  FileText, 
  Settings, 
  MessageSquare,
  Menu,
  X,
  Moon,
  Sun,
  WifiOff
} from 'lucide-react';
import { useState } from 'react';

export default function Layout({ children, darkMode, toggleDarkMode, offlineMode, theme }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/upload', icon: Upload, label: 'Upload Data' },
    { path: '/insights', icon: Lightbulb, label: 'AI Insights' },
    { path: '/forecasts', icon: TrendingUp, label: 'Forecasts' },
    { path: '/reports', icon: FileText, label: 'Reports' },
    { path: '/chat', icon: MessageSquare, label: 'Chat with Data' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  const themeColors = {
    corporate: 'from-blue-600 to-blue-700',
    vibrant: 'from-purple-600 to-pink-600',
    dark: 'from-gray-800 to-gray-900'
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 flex flex-col`}>
        {/* Logo */}
        <div className={`h-16 flex items-center justify-between px-4 bg-gradient-to-r ${themeColors[theme]} text-white`}>
          {sidebarOpen && <h1 className="text-xl font-bold">Data Sculptor</h1>}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 mx-2 rounded-lg transition-all ${
                  isActive 
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400' 
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                title={!sidebarOpen ? item.label : ''}
              >
                <Icon size={20} />
                {sidebarOpen && <span className="font-medium">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          {sidebarOpen && offlineMode && (
            <div className="flex items-center gap-2 text-sm text-orange-600 dark:text-orange-400 mb-2">
              <WifiOff size={16} />
              <span>Offline Mode</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
              {navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {offlineMode && (
              <span className="px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-sm rounded-full font-medium">
                Offline Mode Active
              </span>
            )}
            
            <button
              onClick={toggleDarkMode}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-gray-900">
          {children}
        </main>
      </div>
    </div>
  );
}
