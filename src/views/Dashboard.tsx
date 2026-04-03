
import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { ICONS, ASSET_PATHS, ROUTES, SCHEDULES } from '../constants';
import { kutsStore } from '../services/store';
import { getTravelAdvice } from '../services/aiService';
import { getLiveShuttles, Shuttle } from '../services/shuttleService';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../services/AuthContext';
import { LogOut } from 'lucide-react';
const Dashboard: React.FC<{ setActiveTab?: (tab: string) => void }> = ({ setActiveTab }) => {
  const [query, setQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [stats, setStats] = useState(kutsStore.getStats());
  const [liveShuttles, setLiveShuttles] = useState<Shuttle[]>([]);
  const [visionHistoryCount, setVisionHistoryCount] = useState(0);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { logout } = useAuth();

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
      setIsLoggingOut(false);
    }
  };

  useEffect(() => {
    const sync = () => setStats(kutsStore.getStats());
    const fetchLive = async () => {
      const shuttles = await getLiveShuttles();
      setLiveShuttles(shuttles);
    };

    // Load AI history count
    const history = JSON.parse(localStorage.getItem('kuts_vision_history') || '[]');
    setVisionHistoryCount(history.length);

    sync();
    fetchLive();

    window.addEventListener('kuts-store-update', sync);
    const interval = setInterval(fetchLive, 5000);

    return () => {
      window.removeEventListener('kuts-store-update', sync);
      clearInterval(interval);
    };
  }, []);

  const handleAiAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsAiLoading(true);
    const contextStr = `Store State: ${JSON.stringify({
      fleet: kutsStore.getBuses().length,
      activeBookings: kutsStore.getBookings().length,
      liveTracking: liveShuttles.length
    })}`;
    const response = await getTravelAdvice(`${contextStr}\n\nUser Question: ${query}`);
    setAiResponse(response || "I couldn't generate a response.");
    setIsAiLoading(false);
  };

  const occupancyData = [
    { name: 'Hill Runner', load: 85 },
    { name: 'Town Link', load: 45 },
    { name: 'Medical', load: 30 },
    { name: 'Main Campus', load: 65 },
  ];

  const nextDeparture = SCHEDULES[0];
  const nextRoute = ROUTES.find(r => r.id === nextDeparture?.routeId);

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Hero Header */}
      <div className="flex flex-col lg:flex-row justify-between items-center gap-6 bg-gradient-to-br from-white to-blue-50 dark:from-slate-900 dark:to-slate-800 p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden relative group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full blur-3xl -mr-32 -mt-32 group-hover:bg-green-500/10 transition-colors"></div>
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6 relative z-10 flex-1">
          <div className="w-24 h-24 md:w-32 md:h-32 bg-white dark:bg-slate-800 p-2 md:p-3 rounded-3xl shadow-xl shadow-green-900/20 border-2 border-green-100 dark:border-green-800/50 flex items-center justify-center hover:shadow-2xl hover:shadow-green-900/30 transition-all duration-300 transform hover:scale-105">
            <img src={ASSET_PATHS.LOGO} alt="Kabale University Logo" className="w-full h-full object-contain" />
          </div>
          <div className="text-center md:text-left">
            <div className="inline-block md:inline-block mb-2">
              <span className="text-xs font-extrabold text-green-700 dark:text-green-400 uppercase tracking-widest bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-full border border-green-200 dark:border-green-800/50">Official Transport System</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-white uppercase leading-tight tracking-tight">Kabale University<br /><span className="text-green-700 dark:text-green-400">Transport System</span></h1>
            <p className="text-slate-600 dark:text-slate-300 mt-2 font-medium text-sm md:text-base">Centralized operations hub for real-time university logistics.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="px-4 py-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-xl text-[10px] font-black uppercase tracking-widest border border-green-100 dark:border-green-800/30 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            Ops System Live
          </div>
          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl text-[10px] font-black uppercase tracking-widest border border-red-100 dark:border-red-800/30 flex items-center gap-2 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoggingOut ? (
              <>
                <div className="w-3 h-3 border-2 border-red-700/30 border-t-red-700 rounded-full animate-spin"></div>
                Logging out...
              </>
            ) : (
              <>
                <LogOut size={12} />
                Logout
              </>
            )}
          </button>
        </div>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Live Shuttles', val: liveShuttles.length, sub: 'Hill Runner Active', icon: ICONS.Bus, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Active Routes', val: ROUTES.length, sub: 'Campus & Functional', icon: ICONS.Map, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Total Bookings', val: stats.totalBookings, sub: 'Last 24 Hours', icon: ICONS.History, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'AI Prototypes', val: visionHistoryCount, sub: 'Neural Visions', icon: ICONS.Sparkles, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] flex items-center gap-4 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all cursor-default">
            <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color} dark:bg-opacity-10 shadow-sm`}>
              <stat.icon />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-slate-800 dark:text-white tabular-nums leading-none mb-1">{stat.val}</p>
              <p className="text-[9px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-tighter">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Feature Widgets Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Quick Access Tracker */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Live Tracker Preview</h3>
              <div className="w-8 h-8 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg flex items-center justify-center">
                <ICONS.Map size={16} />
              </div>
            </div>
            <div className="space-y-3">
              {liveShuttles.slice(0, 2).map(shuttle => (
                <div key={shuttle.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-between border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{shuttle.name}</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Near {shuttle.nextStop}</span>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={() => setActiveTab?.('tracker')}
            className="w-full py-4 bg-slate-900 dark:bg-slate-800 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all"
          >
            Launch Full Tracker
          </button>
        </div>

        {/* Schedule Preview */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Upcoming Departure</h3>
              <div className="w-8 h-8 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-lg flex items-center justify-center">
                <ICONS.Calendar size={16} />
              </div>
            </div>
            <div className="p-4 bg-purple-50 dark:bg-purple-900/10 rounded-2xl border border-purple-100 dark:border-purple-900/30">
              <div className="flex justify-between items-start mb-2">
                <span className="text-2xl font-black text-purple-700 dark:text-purple-400">{nextDeparture?.departureTime}</span>
                <span className="px-2 py-0.5 bg-white dark:bg-slate-800 text-[9px] font-black uppercase text-purple-600 rounded-md shadow-sm">Today</span>
              </div>
              <p className="text-xs font-bold text-slate-800 dark:text-white mb-1">{nextRoute?.name}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-black">Gate 1 Departure</p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab?.('calendar')}
            className="w-full py-4 border-2 border-slate-100 dark:border-slate-800 text-slate-800 dark:text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
          >
            View Event Calendar
          </button>
        </div>

        {/* Vision Lab / AI Assistant */}
        <div className="lg:col-span-1 bg-slate-950 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500 rounded-full blur-3xl -mr-16 -mt-16 opacity-20"></div>

          <div className="mb-6 relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-500 text-slate-900 rounded-xl flex items-center justify-center shadow-lg shadow-green-900/20">
                <ICONS.Sparkles />
              </div>
              <h3 className="font-black text-lg">System Intelligence</h3>
            </div>

            <div className="text-xs leading-relaxed text-slate-400 mb-6 bg-white/5 p-4 rounded-xl border border-white/5">
              {aiResponse ? (
                <div className="animate-fadeIn text-slate-200">
                  {aiResponse}
                </div>
              ) : (
                <p className="italic">How can I assist with your transport logistics today? Ask about fleet status, efficiency, or travel advice.</p>
              )}
            </div>
          </div>

          <form onSubmit={handleAiAsk} className="relative z-10 w-full">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask the system..."
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 px-5 pr-14 text-sm text-white outline-none focus:ring-2 focus:ring-green-500 transition-all"
            />
            <button
              type="submit"
              disabled={isAiLoading}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-green-500 text-slate-900 rounded-xl hover:bg-green-400 transition-all disabled:opacity-50"
            >
              {isAiLoading ? <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin"></div> : <ICONS.ArrowRight />}
            </button>
          </form>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-500 dark:bg-green-500/5 rounded-full blur-[80px] -mr-48 -mb-48 opacity-10"></div>
        <div className="flex justify-between items-center mb-10 relative z-10">
          <div>
            <h3 className="text-xl font-black text-slate-800 dark:text-white">Route Efficiency Metrics</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Real-time occupancy and performance analytics</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-600"></div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Normal</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Peak</span>
            </div>
          </div>
        </div>
        <div className="h-64 relative z-10">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={occupancyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} dy={10} />
              <YAxis hide />
              <Tooltip
                cursor={{ fill: 'rgba(26, 95, 43, 0.05)', radius: 12 }}
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
              />
              <Bar dataKey="load" radius={[12, 12, 12, 12]} barSize={60}>
                {occupancyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.load > 80 ? '#ef4444' : '#1a5f2b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
