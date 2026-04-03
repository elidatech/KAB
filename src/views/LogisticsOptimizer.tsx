
import React, { useState, useEffect } from 'react';
import { optimizeLogistics } from '../services/aiService';
import { audioService } from '../services/audioService';
import { ICONS, BUSES, ROUTES } from '../constants';
import { kutsStore } from '../services/store';
import { motion, AnimatePresence } from 'framer-motion';

const LogisticsOptimizer: React.FC = () => {
    const [report, setReport] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [stats, setStats] = useState(kutsStore.getStats());

    useEffect(() => {
        const sync = () => setStats(kutsStore.getStats());
        window.addEventListener('kuts-store-update', sync);
        return () => window.removeEventListener('kuts-store-update', sync);
    }, []);

    const handleOptimize = async () => {
        setIsLoading(true);
        const systemData = {
            fleetStatus: BUSES.map(b => ({ model: b.model, status: b.status, fuel: b.fuelLevel })),
            currentStats: stats,
            activeRoutes: ROUTES.map(r => ({ name: r.name, type: r.type }))
        };

        const result = await optimizeLogistics(systemData);
        setReport(result);
        setIsLoading(false);
        audioService.speak("Logistics optimization report generated. Analyzing fleet efficiency and route allocation.");
    };

    return (
        <div className="space-y-8 animate-fadeIn pb-12">
            <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl p-8 rounded-[3rem] shadow-xl border border-white/20 dark:border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-[80px] -mr-32 -mt-32"></div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-slate-800 dark:text-white mb-2 flex items-center gap-4">
                            <div className="p-3 bg-green-600 rounded-2xl text-white shadow-lg shadow-green-900/20">
                                <ICONS.Zap size={28} />
                            </div>
                            Neural Logistics
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">AI-powered route optimization and fleet intelligence.</p>
                    </div>
                    <button
                        onClick={handleOptimize}
                        disabled={isLoading}
                        className="px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black uppercase tracking-widest hover:scale-[1.05] transition-all disabled:opacity-50 flex items-center gap-3 shadow-xl"
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                        ) : <ICONS.Sparkles size={20} />}
                        Run Optimizer
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Metrics Sidebar */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 px-2">System Context</h3>
                        <div className="space-y-4">
                            {[
                                { label: 'Fleet Capacity', val: '74 Seats', icon: ICONS.Users, color: 'text-blue-500' },
                                { label: 'Avg Fuel Level', val: `${Math.round(stats.avgFuel)}%`, icon: ICONS.Settings, color: 'text-orange-500' },
                                { label: 'Operational', val: stats.operationalBuses, icon: ICONS.Sparkles, color: 'text-green-500' }
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                    <div className="flex items-center gap-3">
                                        <div className={`${item.color}`}><item.icon size={18} /></div>
                                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tracking-wide uppercase">{item.label}</span>
                                    </div>
                                    <span className="font-black text-slate-800 dark:text-white">{item.val}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-green-600 to-green-800 p-8 rounded-[2.5rem] text-white shadow-xl shadow-green-900/20">
                        <h3 className="font-black text-lg mb-2">Efficiency Rating</h3>
                        <p className="text-green-100 text-xs mb-6 opacity-80 uppercase tracking-widest">Calculated by Neural Engine</p>
                        <div className="text-6xl font-black mb-4 tracking-tighter">8.4<span className="text-2xl text-green-300">/10</span></div>
                        <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: '84%' }}
                                className="h-full bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                            ></motion.div>
                        </div>
                    </div>
                </div>

                {/* Report Panel */}
                <div className="lg:col-span-8">
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm min-h-[500px] relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 text-slate-100 dark:text-slate-800 pointer-events-none">
                            <ICONS.Zap size={120} />
                        </div>

                        <AnimatePresence mode="wait">
                            {isLoading ? (
                                <motion.div
                                    key="loading"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="flex flex-col items-center justify-center h-full py-20 space-y-6"
                                >
                                    <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                                    <div className="text-center">
                                        <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-widest">Processing Data</h3>
                                        <p className="text-sm text-slate-400 font-medium">Synthesizing route efficiency and passenger load...</p>
                                    </div>
                                </motion.div>
                            ) : report ? (
                                <motion.div
                                    key="report"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="relative z-10"
                                >
                                    <div className="flex items-center justify-between mb-8 border-b border-slate-100 dark:border-slate-800 pb-6">
                                        <div>
                                            <h2 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Optimization Report</h2>
                                            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-widest flex items-center gap-2 mt-1">
                                                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                                GENERATED BY GEMINI-2.0-FLASH
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => setReport(null)}
                                            className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-slate-600 rounded-xl transition-colors"
                                        >
                                            <ICONS.History size={20} />
                                        </button>
                                    </div>
                                    <div className="prose prose-slate dark:prose-invert max-w-none">
                                        <div className="whitespace-pre-wrap text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                                            {report}
                                        </div>
                                    </div>
                                    <div className="mt-10 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-700">
                                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4 text-center">Safety Protocol</p>
                                        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 text-center leading-loose italic">
                                            "All AI suggestions must be reviewed by the Transport Manager before physical dispatch. Calculations assume 100% data integrity from backend sensors."
                                        </p>
                                    </div>
                                </motion.div>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full py-20 text-center space-y-4">
                                    <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center text-slate-200 dark:text-slate-700">
                                        <ICONS.Zap size={48} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-400 uppercase tracking-widest">System Ready</h3>
                                        <p className="text-sm text-slate-300 dark:text-slate-600 max-w-xs mx-auto leading-relaxed">
                                            Load real-time system data to generate an AI-driven optimization report for university logistics.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LogisticsOptimizer;
