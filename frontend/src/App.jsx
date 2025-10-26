import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Insights from './pages/Insights';
import Forecasts from './pages/Forecasts';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Chat from './pages/Chat';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [theme, setTheme] = useState('corporate');

  useEffect(() => {
    // Load settings from localStorage
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    const savedTheme = localStorage.getItem('theme') || 'corporate';
    
    setDarkMode(savedDarkMode);
    setTheme(savedTheme);

    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }

    // Check online status
    const updateOnlineStatus = () => {
      setOfflineMode(!navigator.onLine);
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    updateOnlineStatus();

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', newMode);
    
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const changeTheme = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return (
    <Router>
      <Layout 
        darkMode={darkMode} 
        toggleDarkMode={toggleDarkMode}
        offlineMode={offlineMode}
        theme={theme}
      >
        <Routes>
          <Route path="/" element={<Dashboard theme={theme} />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/forecasts" element={<Forecasts />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={
            <Settings 
              darkMode={darkMode} 
              toggleDarkMode={toggleDarkMode}
              theme={theme}
              changeTheme={changeTheme}
            />
          } />
          <Route path="/chat" element={<Chat />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
