import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getToken, clearToken } from './api/client';
import type { Quote } from './types';
import './index.css';

// Dark mode context
export const DarkModeContext = React.createContext<{
  darkMode: boolean;
  toggleDarkMode: () => void;
}>({
  darkMode: false,
  toggleDarkMode: () => {},
});

// Import components
import AuthForm from './components/AuthForm';
import WatchlistPanel from './components/WatchlistPanel';
import HistoricalChart from './components/HistoricalChart';
import StockSelector from './components/StockSelector';
import MetricsPanel from './components/MetricsPanel';
import LiveChart from './components/LiveChart';
import LandingPage from './pages/LandingPage';
import RegisterPage from './pages/RegisterPage';

const DEFAULT_SYMBOLS = import.meta.env.VITE_SYMBOLS
  ? import.meta.env.VITE_SYMBOLS.split(',').map(s => s.trim()).filter(Boolean)
  : ['AAPL', 'MSFT', 'TSLA'];

// Protected route
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = getToken();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

// Dashboard
const Dashboard: React.FC = () => {
  const [symbol, setSymbol] = useState<string>(DEFAULT_SYMBOLS[0]);
  const [view, setView] = useState<'live' | 'history'>('live');

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">TradePulse</h1>
          <button
            onClick={() => {
              clearToken();
              window.location.href = '/';
            }}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <StockSelector symbols={DEFAULT_SYMBOLS} value={symbol} onChange={setSymbol} />
            <MetricsPanel quote={null} />
            <WatchlistPanel onSelect={(selectedSymbol) => {
              setSymbol(selectedSymbol);
              setView('live');
            }} />
          </div>
          <div className="lg:col-span-3 bg-gray-800 rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium">
                {symbol} - {view === 'live' ? 'Live' : 'Historical'} Data
              </h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => setView('live')}
                  className={`px-3 py-1 rounded-md ${view === 'live' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                >
                  Live
                </button>
                <button
                  onClick={() => setView('history')}
                  className={`px-3 py-1 rounded-md ${view === 'history' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                >
                  History
                </button>
              </div>
            </div>
            {view === 'live' ? <LiveChart data={[]} /> : <HistoricalChart symbol={symbol} />}
          </div>
        </div>
      </div>
    </div>
  );
};

// App Router
const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('darkMode');
    return savedMode ? JSON.parse(savedMode) : true; // Default to dark mode
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <DarkModeContext.Provider value={{ darkMode, toggleDarkMode }}>
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
              <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                  Sign in to your account
                </h2>
              </div>
              <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                  <AuthForm onAuth={() => (window.location.href = '/dashboard')} />
                </div>
              </div>
            </div>
          }
        />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
    </DarkModeContext.Provider>
  );
};

export default App;
