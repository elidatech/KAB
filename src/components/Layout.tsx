
import React from 'react';
import { ICONS, ASSET_PATHS } from '../constants';
import { UserRole } from '../types';
import { useAuth } from '../services/AuthContext';
import { LogOut, Volume2, VolumeX } from 'lucide-react';
import { audioService } from '../services/audioService';

const AudioToggle: React.FC = () => {
  const [enabled, setEnabled] = React.useState(audioService.isEnabled());

  React.useEffect(() => {
    const handleToggle = (e: any) => setEnabled(e.detail);
    window.addEventListener('kuts-audio-toggle', handleToggle);
    return () => window.removeEventListener('kuts-audio-toggle', handleToggle);
  }, []);

  return (
    <button
      onClick={() => audioService.setEnabled(!enabled)}
      className={`p-1.5 md:p-2 rounded-full transition-all ${enabled ? 'text-green-600 bg-green-50 dark:bg-green-900/20' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
      title={enabled ? 'Mute Voice Over' : 'Unmute Voice Over'}
    >
      {enabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
    </button>
  );
};

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userName: string;
  userRole: UserRole;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, userName, userRole }) => {
  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: ICONS.Dashboard, roles: [UserRole.STUDENT, UserRole.STAFF, UserRole.ADMIN, UserRole.TRANSPORT_MANAGER, UserRole.SECURITY] },
    { id: 'booking', label: 'Book Ride', icon: ICONS.Route, roles: [UserRole.STUDENT, UserRole.STAFF] },
    { id: 'history', label: 'My Bookings', icon: ICONS.FileCheck, roles: [UserRole.STUDENT, UserRole.STAFF] },
    { id: 'navigation', label: 'Navigation', icon: ICONS.Map, roles: [UserRole.STUDENT, UserRole.STAFF, UserRole.ADMIN] },
    { id: 'tracker', label: 'Live Tracker', icon: ICONS.Bus, roles: [UserRole.STUDENT, UserRole.STAFF, UserRole.ADMIN, UserRole.TRANSPORT_MANAGER] },
    { id: 'calendar', label: 'Schedule Calendar', icon: ICONS.Calendar, roles: [UserRole.STUDENT, UserRole.STAFF, UserRole.ADMIN, UserRole.TRANSPORT_MANAGER] },
    { id: 'visualizer', label: 'Neural Logistics', icon: ICONS.Zap, roles: [UserRole.STUDENT, UserRole.STAFF, UserRole.ADMIN] },
    { id: 'bookings', label: 'Manage Bookings', icon: ICONS.Route, roles: [UserRole.ADMIN, UserRole.TRANSPORT_MANAGER] },
    { id: 'fleet', label: 'Fleet Mgmt', icon: ICONS.Bus, roles: [UserRole.ADMIN, UserRole.TRANSPORT_MANAGER] },
    { id: 'drivers', label: 'Drivers', icon: ICONS.Users, roles: [UserRole.ADMIN, UserRole.TRANSPORT_MANAGER] },
    { id: 'settings', label: 'Settings', icon: ICONS.Settings, roles: [UserRole.STUDENT, UserRole.STAFF, UserRole.ADMIN, UserRole.TRANSPORT_MANAGER, UserRole.SECURITY] },
  ];

  const navItems = allNavItems.filter(item => item.roles.includes(userRole));

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 dark:bg-slate-950 text-white flex-shrink-0 flex flex-col hidden md:flex border-r border-slate-800 dark:border-slate-800">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center p-1 shadow-inner">
              <img src={ASSET_PATHS.LOGO} alt="Kabale University Logo" className="object-contain" />
            </div>
            <div>
              <h1 className="text-sm font-bold leading-tight text-white tracking-tight uppercase">Kabale University<br />Transport System</h1>
              <p className="text-[10px] text-yellow-500 font-bold uppercase tracking-widest mt-1">
                {userRole.replace('_', ' ')}
              </p>
            </div>
          </div>

          <nav className="space-y-1.5 overflow-y-auto max-h-[calc(100vh-200px)] custom-scrollbar">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === item.id
                  ? 'bg-green-700 text-white shadow-lg shadow-green-900/40 translate-x-1'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
              >
                <div className={`${activeTab === item.id ? 'text-yellow-400' : ''}`}>
                  <item.icon />
                </div>
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center border-2 border-green-600 overflow-hidden shadow-lg">
              <img src={ASSET_PATHS.USER_PROFILE} alt="Avatar" />
            </div>
            <div className="overflow-hidden">
              <p className="font-bold text-sm truncate">{userName}</p>
              <p className="text-[10px] text-slate-400 truncate uppercase tracking-widest">{userRole}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-slate-950 overflow-y-auto scroll-smooth">
        <header className="h-16 md:h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-8 sticky top-0 z-10 backdrop-blur-md bg-white/90 dark:bg-slate-900/90">
          <div className="flex items-center gap-3 md:gap-4">
            <h2 className="text-lg md:text-xl font-extrabold text-slate-800 dark:text-white capitalize tracking-tight truncate max-w-[150px] sm:max-w-none">{activeTab.replace('-', ' ')}</h2>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <div className="relative hidden lg:block">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <ICONS.Search />
              </span>
              <input
                type="text"
                placeholder="Search..."
                className="pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-full text-sm text-slate-800 dark:text-white focus:ring-2 focus:ring-green-600 w-48 xl:w-72 transition-all outline-none"
              />
            </div>

            <button className="p-1.5 md:p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full relative transition-colors">
              <ICONS.Bell />
              <span className="absolute top-1.5 right-1.5 md:top-2 md:right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900 animate-pulse"></span>
            </button>

            <AudioToggle />

            <div className="h-6 md:h-8 w-px bg-slate-200 dark:bg-slate-800 mx-1 md:mx-2"></div>

            <div className="flex items-center gap-2 md:gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-[9px] md:text-[10px] text-green-700 dark:text-green-400 font-bold uppercase leading-none mb-1">Session</p>
                <p className="text-[11px] md:text-xs font-black text-slate-800 dark:text-white">Verified</p>
              </div>
              <div className="p-1.5 md:p-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg md:rounded-xl border border-green-100 dark:border-green-800 shadow-sm">
                <ICONS.Sparkles />
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>

      {/* Mobile Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 flex justify-around p-3 z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        {navItems.slice(0, 5).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center p-2 rounded-xl transition-all ${activeTab === item.id ? 'text-green-700 dark:text-green-400 scale-110' : 'text-slate-400 dark:text-slate-500'
              }`}
          >
            <item.icon />
            <span className="text-[9px] font-bold mt-1 uppercase tracking-tighter truncate w-12 text-center">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Layout;
