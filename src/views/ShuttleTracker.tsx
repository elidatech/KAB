
import React, { useState, useEffect } from 'react';
import MapControl from '../components/MapControl';
import { getLiveShuttles, Shuttle } from '../services/shuttleService';
import { ICONS } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';

const ShuttleTracker: React.FC = () => {
    const [shuttles, setShuttles] = useState<Shuttle[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedShuttle, setSelectedShuttle] = useState<string | null>(null);

    useEffect(() => {
        const fetchShuttles = async () => {
            const data = await getLiveShuttles();
            setShuttles(data);
            setIsLoading(false);
        };

        fetchShuttles();
        const interval = setInterval(fetchShuttles, 3000); // Update every 3 seconds
        return () => clearInterval(interval);
    }, []);

    const getOccupancyColor = (occ: string) => {
        switch (occ) {
            case 'Low': return 'text-green-500 bg-green-500/10';
            case 'Medium': return 'text-yellow-500 bg-yellow-500/10';
            case 'High': return 'text-red-500 bg-red-500/10';
            default: return 'text-slate-400 bg-slate-400/10';
        }
    };

    return (
        <div className="space-y-8 animate-fadeIn pb-12">
            <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl p-8 rounded-[3rem] shadow-xl border border-white/20 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="space-y-1">
                    <h1 className="text-4xl font-black text-slate-800 dark:text-white flex items-center gap-4">
                        <div className="p-3 bg-green-600 rounded-2xl text-white shadow-lg shadow-green-900/20">
                            <ICONS.Bus size={28} />
                        </div>
                        Live Shuttle Tracker
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">Real-time GPS tracking and shuttle occupancy metrics.</p>
                </div>
                <div className="flex items-center gap-3 px-6 py-3 bg-white/50 dark:bg-slate-800/50 rounded-2xl border border-white/20">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Live Simulation Active</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-4 space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Shuttles</h3>
                        <span className="text-[10px] font-bold px-2 py-1 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-full">{shuttles.length} tracking</span>
                    </div>

                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                        {isLoading ? (
                            [1, 2].map(i => (
                                <div key={i} className="h-24 bg-white dark:bg-slate-900 rounded-3xl animate-pulse border border-slate-100 dark:border-slate-800"></div>
                            ))
                        ) : (
                            shuttles.map(shuttle => (
                                <button
                                    key={shuttle.id}
                                    onClick={() => setSelectedShuttle(shuttle.id)}
                                    className={`w-full p-6 rounded-[2rem] border transition-all text-left flex items-start gap-4 group ${selectedShuttle === shuttle.id ? 'bg-green-600 border-green-600 shadow-lg shadow-green-900/30' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-green-200 dark:hover:border-green-900 shadow-sm'}`}
                                >
                                    <div className={`p-4 rounded-2xl transition-colors ${selectedShuttle === shuttle.id ? 'bg-white/20 text-white' : 'bg-green-50 dark:bg-green-900/20 text-green-600'}`}>
                                        <ICONS.Bus size={24} />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-1">
                                            <p className={`font-black text-lg leading-tight ${selectedShuttle === shuttle.id ? 'text-white' : 'text-slate-800 dark:text-white'}`}>{shuttle.name}</p>
                                            <div className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${selectedShuttle === shuttle.id ? 'bg-white/20 text-white' : getOccupancyColor(shuttle.occupancy)}`}>
                                                {shuttle.occupancy}
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <p className={`text-[10px] uppercase font-bold tracking-widest flex items-center gap-1.5 ${selectedShuttle === shuttle.id ? 'text-green-100' : 'text-slate-400'}`}>
                                                <ICONS.Map size={10} /> Next: {shuttle.nextStop}
                                            </p>
                                            <p className={`text-[10px] uppercase font-bold tracking-widest flex items-center gap-1.5 ${selectedShuttle === shuttle.id ? 'text-green-100' : 'text-slate-400'}`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${shuttle.status === 'Moving' ? 'bg-green-400 animate-pulse' : 'bg-slate-300'}`}></div>
                                                {shuttle.status}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>

                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white dark:bg-slate-900 p-4 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative min-h-[500px]">
                        <MapControl
                            center={[-1.25, 29.98]}
                            zoom={15}
                            shuttles={shuttles}
                            className="h-[600px] w-full rounded-[2.5rem] overflow-hidden"
                        />

                        <div className="absolute bottom-8 left-8 right-8 z-[1000] flex gap-4 pointer-events-none">
                            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-4 rounded-3xl border border-white/20 shadow-xl flex-1 flex justify-around items-center">
                                <div className="text-center">
                                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Low Load</p>
                                    <div className="w-12 h-1.5 bg-green-500 rounded-full mx-auto"></div>
                                </div>
                                <div className="text-center">
                                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Medium Load</p>
                                    <div className="w-12 h-1.5 bg-yellow-500 rounded-full mx-auto"></div>
                                </div>
                                <div className="text-center">
                                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">High Load</p>
                                    <div className="w-12 h-1.5 bg-red-500 rounded-full mx-auto"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ShuttleTracker;
