
import React, { useState } from 'react';
import { AuthProvider, useAuth } from './services/AuthContext';
import Layout from './components/Layout';
import Dashboard from './views/Dashboard';
import Booking from './views/Booking';
import Drivers from './views/Drivers';
import Fleet from './views/Fleet';
import Settings from './views/Settings';
import Navigation from './views/Navigation';
import LogisticsOptimizer from './views/LogisticsOptimizer';
import ShuttleTracker from './views/ShuttleTracker';
import ScheduleCalendar from './views/ScheduleCalendar';
import LoginPage from './views/LoginPage';
import RegisterPage from './views/RegisterPage';
import BookingManagement from './views/BookingManagement';
import BookingHistory from './views/BookingHistory';
import { UserRole } from './types';

// ---- Inner app (shown only when authenticated) ----
const AuthenticatedApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { user } = useAuth();

  if (!user) return null;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard setActiveTab={setActiveTab} />;
      case 'booking': return <Booking />;
      case 'navigation': return <Navigation setActiveTab={setActiveTab} />;
      case 'visualizer': return <LogisticsOptimizer />;
      case 'tracker': return <ShuttleTracker />;
      case 'calendar': return <ScheduleCalendar />;
      case 'drivers': return <Drivers />;
      case 'fleet': return <Fleet />;
      case 'settings': return <Settings />;
      case 'bookings': return <BookingManagement />;
      case 'history': return <BookingHistory userId={user.id} />;
      case 'enrollment':
        return (
          <div className="p-8 bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-4">Enrollment</h2>
            <p className="text-slate-500 dark:text-slate-400">Enrollment management coming soon.</p>
          </div>
        );
      case 'profile':
        return (
          <div className="p-8 bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-4">Profile</h2>
            <p className="text-slate-500 dark:text-slate-400">User profile management coming soon.</p>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      userName={user.name}
      userRole={user.role}
    >
      {renderContent()}
    </Layout>
  );
};

// ---- Root: decides whether to show auth or app ----
const Root: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [authPage, setAuthPage] = useState<'login' | 'register'>('login');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <svg className="animate-spin w-10 h-10 text-green-500" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          <p className="text-slate-400 text-sm font-medium">Loading Kabale University Transport System…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (authPage === 'register') {
      return <RegisterPage onNavigateToLogin={() => setAuthPage('login')} />;
    }
    return <LoginPage onNavigateToRegister={() => setAuthPage('register')} />;
  }

  return <AuthenticatedApp />;
};

// ---- App: wrap everything in AuthProvider ----
const App: React.FC = () => (
  <AuthProvider>
    <Root />
  </AuthProvider>
);

export default App;
