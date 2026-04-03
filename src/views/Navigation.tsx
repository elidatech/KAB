import React, { useState, useEffect } from 'react';
import { searchNearbyPlaces } from '../services/aiService';
import { getRoute, getRouteSummary, RouteData, getDistancesMatrix } from '../services/mapService';
import { kutsStore } from '../services/store';
import { ICONS } from '../constants';
import MapControl from '../components/MapControl';
import { motion, AnimatePresence } from 'framer-motion';
import { audioService } from '../services/audioService';

interface NavigationProps {
  setActiveTab?: (tab: string) => void;
}

const Navigation: React.FC<NavigationProps> = ({ setActiveTab }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ text: string, places: { title: string, type: string, distance?: number }[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [location] = useState<{ lat: number, lng: number }>({ lat: -1.25, lng: 29.98 }); // Kabale University default
  const [markers, setMarkers] = useState<any[]>([]);
  const [activeRoute, setActiveRoute] = useState<[number, number][]>([]);
  const [routeInfo, setRouteInfo] = useState<RouteData | null>(null);
  const [routeSummary, setRouteSummary] = useState<string | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [selectedPlaceIdx, setSelectedPlaceIdx] = useState<number | null>(null);
  const [travelMode, setTravelMode] = useState<'driving' | 'walking' | 'cycling'>('driving');
  const [showSteps, setShowSteps] = useState(false);

  const handleBookRide = () => {
    if (routeInfo && selectedPlaceIdx !== null && markers[selectedPlaceIdx]) {
      const destination = markers[selectedPlaceIdx].title;
      kutsStore.setPendingRoute("Main Campus", destination);
      if (setActiveTab) setActiveTab('booking');
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    setResults(null);
    setMarkers([]);
    setActiveRoute([]);
    setRouteInfo(null);
    setRouteSummary(null);
    setSelectedPlaceIdx(null);
    setShowSteps(false);

    const result = await searchNearbyPlaces(query, location.lat, location.lng);

    // Create markers with mocked positions
    const newMarkers = result.places.map((p) => ({
      position: [location.lat + (Math.random() - 0.5) * 0.03, location.lng + (Math.random() - 0.5) * 0.03] as [number, number],
      title: p.title,
      type: p.type as any,
      description: "Tap to calculate route"
    }));

    // Calculate real road distances using Matrix API
    const destinations = newMarkers.map(m => m.position);
    const distances = await getDistancesMatrix([location.lat, location.lng], destinations, travelMode);

    const enrichedPlaces = result.places.map((p, i) => ({
      ...p,
      distance: distances[i]
    }));

    setResults({ ...result, places: enrichedPlaces });
    setMarkers(newMarkers);
    setIsLoading(false);
  };

  const handleSelectPlace = async (idx: number) => {
    const marker = markers[idx];
    if (!marker) return;

    setSelectedPlaceIdx(idx);
    setIsRouting(true);
    setRouteSummary(null);
    setShowSteps(false);

    const routeData = await getRoute([location.lat, location.lng], marker.position, travelMode);
    if (routeData) {
      setActiveRoute(routeData.coordinates);
      setRouteInfo(routeData);

      // Fetch AI summary for the route
      const summary = await getRouteSummary("Main Campus", marker.title, routeData.distance, travelMode);
      setRouteSummary(summary);
      audioService.speak(summary);
    }
    setIsRouting(false);
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl p-8 rounded-[3rem] shadow-xl border border-white/20 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black text-slate-800 dark:text-white flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-900/20">
              <ICONS.Map size={28} />
            </div>
            Smart Navigation
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">Intelligent facility search and real-time transit routing.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
            <form onSubmit={handleSearch} className="space-y-6 relative z-10">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Search Near You</label>
                <div className="relative">
                  <ICONS.Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g., Medical centers..."
                    className="w-full bg-slate-50 dark:bg-slate-805 border border-slate-200 dark:border-slate-700 rounded-2xl py-5 pl-14 pr-4 text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-blue-600/10 transition-all font-semibold"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-900/20 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <ICONS.Search size={18} />
                    Locate Facilities
                  </>
                )}
              </button>
            </form>
          </div>

          <AnimatePresence>
            {results && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Available Destinations</h3>
                  <span className="text-[10px] font-bold px-2 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-full">{results.places.length} found</span>
                </div>
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                  {results.places.map((place, i) => (
                    <button
                      key={i}
                      onClick={() => handleSelectPlace(i)}
                      className={`w-full p-5 rounded-3xl border transition-all text-left flex items-start gap-4 group ${selectedPlaceIdx === i ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-900/30' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-900 shadow-sm'}`}
                    >
                      <div className={`p-3 rounded-2xl transition-colors ${selectedPlaceIdx === i ? 'bg-white/20 text-white' : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600'}`}>
                        <ICONS.Bus size={20} />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <p className={`font-black text-sm leading-tight ${selectedPlaceIdx === i ? 'text-white' : 'text-slate-800 dark:text-white'}`}>{place.title}</p>
                          {place.distance && (
                            <span className={`text-[10px] font-black whitespace-nowrap ml-2 ${selectedPlaceIdx === i ? 'text-blue-100' : 'text-blue-600'}`}>
                              {(place.distance / 1000).toFixed(1)} km
                            </span>
                          )}
                        </div>
                        <p className={`text-[10px] uppercase font-bold tracking-widest ${selectedPlaceIdx === i ? 'text-blue-100' : 'text-slate-400'}`}>{place.type}</p>
                      </div>
                      {!isRouting && selectedPlaceIdx !== i && <ICONS.ArrowRight className="text-slate-200 group-hover:text-blue-600 group-hover:translate-x-1 mt-1 transition-all" size={16} />}
                      {isRouting && selectedPlaceIdx === i && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mt-1"></div>}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative group">
            <div className="absolute top-8 left-8 z-[1000] flex bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-1.5 rounded-2xl border border-white/20 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity">
              {[
                { id: 'driving', icon: ICONS.Bus, label: 'Bus' },
                { id: 'walking', icon: ICONS.User, label: 'Walk' },
                { id: 'cycling', icon: ICONS.Settings, label: 'Cycle' }
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setTravelMode(m.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${travelMode === m.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'}`}
                >
                  <m.icon size={14} />
                  {m.label}
                </button>
              ))}
            </div>
            <MapControl
              center={[location.lat, location.lng]}
              markers={markers}
              route={activeRoute}
            />
            {routeInfo && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="absolute top-8 right-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl border border-white/20 dark:border-white/10 shadow-2xl z-[1000] min-w-[200px]"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center gap-8">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Distance</p>
                      <p className="text-2xl font-black text-slate-800 dark:text-white">{(routeInfo.distance / 1000).toFixed(1)} <span className="text-sm">km</span></p>
                    </div>
                    <div className="w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-center text-green-600">
                      <ICONS.Bus size={20} />
                    </div>
                  </div>
                  <div className="h-px bg-slate-100 dark:bg-slate-800"></div>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Estimated Time</p>
                      <p className="text-2xl font-black text-slate-800 dark:text-white">{Math.round(routeInfo.duration / 60)} <span className="text-sm">mins</span></p>
                    </div>
                    <button
                      onClick={() => setShowSteps(!showSteps)}
                      className={`p-2 rounded-lg transition-colors ${showSteps ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                    >
                      <ICONS.Settings size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <AnimatePresence>
            {showSteps && routeInfo && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden"
              >
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Step-by-Step Navigation</h3>
                <div className="space-y-6">
                  {routeInfo.steps.map((step, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-blue-600 mt-1.5"></div>
                        {i < routeInfo.steps.length - 1 && <div className="w-0.5 flex-1 bg-slate-100 dark:bg-slate-800 my-1"></div>}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="font-bold text-slate-800 dark:text-white leading-tight">{step.instruction}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                          {step.distance > 0 ? `${(step.distance / 1000).toFixed(2)} km` : ''}
                          {step.name !== 'Unnamed path' ? ` via ${step.name}` : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {routeSummary && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[60px] -mr-32 -mt-32"></div>
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500 text-white rounded-lg flex items-center justify-center">
                      <ICONS.Sparkles size={16} />
                    </div>
                    <h3 className="font-black text-lg uppercase tracking-tight">AI Route Insight</h3>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-lg italic pr-32">"{routeSummary}"</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!results && (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-8 text-slate-200">
                <ICONS.Map size={48} />
              </div>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Ready to explore?</h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-sm text-lg">Use the search bar to locate destinations across the campus and receive AI-optimized transport routes.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navigation;
