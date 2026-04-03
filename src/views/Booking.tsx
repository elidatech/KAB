
import React, { useState, useEffect } from 'react';
import { ICONS, ROUTES, DRIVERS, BUSES } from '../constants';
import { kutsStore } from '../services/store';
import { Schedule, UserRole } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { audioService } from '../services/audioService';
import { useAuth } from '../services/AuthContext';

const Booking: React.FC = () => {
  const { user } = useAuth();
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);
  const [routeCategory, setRouteCategory] = useState<'ALL' | 'CAMPUS' | 'EXTENDED'>('ALL');
  const [pendingRoute, setPendingRoute] = useState<{ origin: string, destination: string } | null>(kutsStore.getPendingRoute());
  const [showConfirmation, setShowConfirmation] = useState<string | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>(kutsStore.getSchedules());
  const [activeBookingSchedule, setActiveBookingSchedule] = useState<Schedule | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [existingBooking, setExistingBooking] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setSchedules([...kutsStore.getSchedules()]);
      setPendingRoute(kutsStore.getPendingRoute());
    };
    window.addEventListener('kuts-store-update', sync);
    return () => window.removeEventListener('kuts-store-update', sync);
  }, []);

  const getSchedulesForSelection = () => {
    let filtered = schedules;
    if (selectedRoute) {
      filtered = schedules.filter(s => s.routeId === selectedRoute);
    } else {
      // Filter by category if no specific route
      filtered = schedules.filter(s => {
        const route = ROUTES.find(r => r.id === s.routeId);
        if (!route) return false;
        if (routeCategory === 'ALL') return true;
        if (routeCategory === 'EXTENDED') return route.type === 'INTER_DISTRICT' || route.type === 'SPECIAL_EVENT';
        return route.type !== 'INTER_DISTRICT' && route.type !== 'SPECIAL_EVENT';
      });
    }
    return filtered;
  };

  const clearPending = () => {
    kutsStore.clearPendingRoute();
  };

  const handleOpenSeatMap = (schedule: Schedule) => {
    if (!user) {
      setBookingError('Please sign in to book a seat.');
      setTimeout(() => setBookingError(null), 4000);
      return;
    }
    // Check if user already has a booking for this schedule
    const hasExisting = kutsStore.userHasBookingForSchedule(user.id, schedule.id);
    if (hasExisting) {
      setExistingBooking(schedule.id);
      setTimeout(() => setExistingBooking(null), 4000);
      return;
    }
    setActiveBookingSchedule(schedule);
    setSelectedSeat(null);
    setBookingError(null);
  };

  const handleBook = async () => {
    if (!activeBookingSchedule || selectedSeat === null || !user) return;

    // Double-check for existing booking before creating new one
    if (kutsStore.userHasBookingForSchedule(user.id, activeBookingSchedule.id)) {
      setBookingError('You already have a booking for this schedule. Please cancel it first.');
      setTimeout(() => setBookingError(null), 4000);
      return;
    }

    const booking = await kutsStore.createBooking(user.id, activeBookingSchedule.id);
    if (booking) {
      setShowConfirmation(activeBookingSchedule.id);
      setActiveBookingSchedule(null);
      setBookingError(null);
      audioService.speak(`Seat ${selectedSeat} secured. We wish you a safe journey to your destination.`);
      setTimeout(() => setShowConfirmation(null), 3000);
    } else {
      setBookingError('Unable to complete booking. Please try again.');
      setTimeout(() => setBookingError(null), 4000);
    }
  };

  return (
    <div className="animate-fadeIn">
      <div className="mb-6 md:mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-white">Commuter Booking</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-sm md:text-base">Verified student bookings are synced directly with university dispatch.</p>
        </div>
        <div className="p-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Active Server Connection
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl mb-2">
            <button
              onClick={() => { setRouteCategory('ALL'); setSelectedRoute(null); }}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${routeCategory === 'ALL' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'}`}
            >
              All
            </button>
            <button
              onClick={() => { setRouteCategory('CAMPUS'); setSelectedRoute(null); }}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${routeCategory === 'CAMPUS' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'}`}
            >
              Campus
            </button>
            <button
              onClick={() => { setRouteCategory('EXTENDED'); setSelectedRoute(null); }}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${routeCategory === 'EXTENDED' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'}`}
            >
              Functional
            </button>
          </div>

          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest px-2 mb-4">
            {routeCategory === 'ALL' ? 'All Available Routes' : routeCategory === 'CAMPUS' ? 'Local Routes' : 'Inter-District'}
          </h3>

          <AnimatePresence>
            {pendingRoute && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-6 bg-slate-900 text-white rounded-[2rem] border-2 border-slate-800 shadow-xl mb-6 relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/10 rounded-full blur-2xl -mr-12 -mt-12 group-hover:scale-110 transition-transform"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-green-400">Map Selection</span>
                    <button onClick={clearPending} className="text-slate-500 hover:text-white transition-colors">
                      <ICONS.Settings size={14} />
                    </button>
                  </div>
                  <p className="font-black text-sm mb-1">{pendingRoute.destination}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">From {pendingRoute.origin}</p>

                  <button
                    onClick={() => {
                      // Attempt to pre-select the "Main Campus - Town" route if it's a town destination
                      if (pendingRoute.destination.toLowerCase().includes('town')) setSelectedRoute('r1');
                      else setSelectedRoute('r2');
                    }}
                    className="w-full mt-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-green-900/40"
                  >
                    Find Matching Shuttle
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {ROUTES.filter(route => {
            if (routeCategory === 'ALL') return true;
            if (routeCategory === 'EXTENDED') return route.type === 'INTER_DISTRICT' || route.type === 'SPECIAL_EVENT';
            return route.type !== 'INTER_DISTRICT' && route.type !== 'SPECIAL_EVENT';
          }).map(route => (
            <button
              key={route.id}
              onClick={() => setSelectedRoute(route.id)}
              className={`w-full text-left p-6 rounded-3xl transition-all border-2 ${selectedRoute === route.id
                ? 'bg-green-700 border-green-700 text-white shadow-xl translate-x-1'
                : 'bg-white dark:bg-slate-900 border-transparent hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-white'
                }`}
            >
              <div className="flex justify-between items-start">
                <p className={`font-black ${selectedRoute === route.id ? 'text-white' : 'text-slate-800 dark:text-white'}`}>{route.name}</p>
                {route.type === 'INTER_DISTRICT' && (
                  <span className={`text-[8px] px-1.5 py-0.5 rounded-md font-bold ${selectedRoute === route.id ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-600'}`}>XTND</span>
                )}
              </div>
              <p className={`text-[10px] font-bold mt-2 uppercase tracking-widest ${selectedRoute === route.id ? 'text-green-100' : 'text-slate-400 dark:text-slate-500'}`}>
                {route.stops.length} Stops • {route.durationMinutes >= 60 ? `${Math.floor(route.durationMinutes / 60)}h ${route.durationMinutes % 60}m` : `${route.durationMinutes}m`}
              </p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
            {getSchedulesForSelection().length === 0 ? (
              <div className="col-span-full h-[400px] flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800 text-slate-400">
                <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-full mb-4">
                  <ICONS.Bus />
                </div>
                <p className="font-bold uppercase tracking-widest text-xs">No active schedules for this selection</p>
              </div>
            ) : (
              getSchedulesForSelection().map(schedule => {
                const route = ROUTES.find(r => r.id === schedule.routeId);
                const driver = DRIVERS.find(d => d.id === schedule.driverId);
                const bus = BUSES.find(b => b.id === schedule.busId);
                const isFull = schedule.availableSeats === 0;

                return (
                  <div key={schedule.id} className={`bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm transition-all group ${isFull ? 'opacity-50' : 'hover:shadow-xl hover:-translate-y-1'}`}>
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-4xl font-black text-slate-800 dark:text-white tabular-nums">{schedule.departureTime}</p>
                          {!selectedRoute && (
                            <div className="px-2 py-0.5 bg-green-500 rounded-lg text-[8px] font-black text-white uppercase animate-pulse">Next</div>
                          )}
                        </div>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{route?.name}</p>
                      </div>
                      <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${schedule.status === 'ON_TIME' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                        }`}>
                        {schedule.status.replace('_', ' ')}
                      </div>
                    </div>

                    <div className="space-y-4 mb-8">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-[10px]">Bus Details</span>
                        <div className="text-right">
                          <p className="font-black text-slate-800 dark:text-white">{bus?.plateNumber}</p>
                          <p className="text-[10px] text-slate-400">{bus?.model}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-[10px]">Live Occupancy</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-green-500 transition-all duration-500"
                              style={{ width: `${(1 - schedule.availableSeats / schedule.totalSeats) * 100}%` }}
                            ></div>
                          </div>
                          <span className="font-black text-slate-800 dark:text-white tabular-nums">{schedule.availableSeats} Left</span>
                        </div>
                      </div>
                    </div>

                    <button
                      disabled={isFull || !!showConfirmation || existingBooking === schedule.id}
                      onClick={() => handleOpenSeatMap(schedule)}
                      className={`w-full py-5 rounded-[1.5rem] font-black uppercase tracking-widest transition-all ${showConfirmation === schedule.id
                        ? 'bg-green-600 text-white scale-95'
                        : existingBooking === schedule.id
                          ? 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 cursor-not-allowed'
                        : isFull
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                          : 'bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 dark:hover:bg-slate-700 shadow-xl shadow-slate-900/10'
                        }`}
                    >
                      {showConfirmation === schedule.id ? 'Seat Secured ✓' : existingBooking === schedule.id ? 'Already Booked' : isFull ? 'Service Full' : 'Secure Seat'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
      {/* Seat Selection Modal */}
      <AnimatePresence>
        {activeBookingSchedule && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setActiveBookingSchedule(null);
                setBookingError(null);
              }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[3.5rem] p-10 shadow-2xl overflow-hidden border border-white/10"
            >
              <div className="flex justify-between items-start mb-8">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white">Select Your Seat</h2>
                    {ROUTES.find(r => r.id === activeBookingSchedule.routeId)?.type === 'INTER_DISTRICT' && (
                      <span className="px-2 py-0.5 bg-blue-600 rounded text-[8px] font-black text-white uppercase">Functional</span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                    {BUSES.find(b => b.id === activeBookingSchedule.busId)?.plateNumber} • {activeBookingSchedule.availableSeats} Available
                  </p>
                </div>
                <button onClick={() => {
                  setActiveBookingSchedule(null);
                  setBookingError(null);
                }} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600">
                  <ICONS.Settings />
                </button>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 p-8 rounded-[3rem] mb-10">
                {/* Visual Bus Interior */}
                <div className="grid grid-cols-4 gap-4 max-w-[280px] mx-auto">
                  {[...Array(BUSES.find(b => b.id === activeBookingSchedule.busId)?.capacity || 20)].map((_, i) => {
                    const seatNum = i + 1;
                    const isBooked = Math.random() > 0.7; // Simulating some booked seats
                    const isPriority = seatNum <= 4;

                    return (
                      <button
                        key={seatNum}
                        disabled={isBooked}
                        onClick={() => setSelectedSeat(seatNum)}
                        className={`h-12 rounded-xl transition-all flex items-center justify-center text-[10px] font-black border-2 ${isBooked
                          ? 'bg-slate-200 dark:bg-slate-800 border-transparent text-slate-400 cursor-not-allowed opacity-50'
                          : selectedSeat === seatNum
                            ? 'bg-green-600 border-green-600 text-white shadow-lg shadow-green-900/30 scale-110'
                            : isPriority
                              ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900 text-blue-600'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 hover:border-green-400'
                          }`}
                      >
                        {seatNum}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-4 items-center mb-8 px-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-md bg-blue-100 border border-blue-200"></div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Priority</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-md bg-white border border-slate-200"></div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Regular</span>
                </div>
              </div>

              {ROUTES.find(r => r.id === activeBookingSchedule.routeId)?.type === 'INTER_DISTRICT' && (
                <div className="mb-8 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-900/30">
                  <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold leading-relaxed">
                    <ICONS.Sparkles size={10} className="inline mr-1" />
                    This is a long-distance functional trip. Ensure you have your faculty authorization ready for inspection.
                  </p>
                </div>
              )}

              {bookingError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-8 p-4 bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-100 dark:border-red-900/30"
                >
                  <p className="text-[10px] text-red-600 dark:text-red-400 font-bold leading-relaxed">
                    ⚠️ {bookingError}
                  </p>
                </motion.div>
              )}

              <button
                onClick={handleBook}
                disabled={selectedSeat === null}
                className={`w-full py-6 rounded-[2rem] font-black uppercase tracking-widest transition-all ${selectedSeat !== null
                  ? 'bg-green-600 text-white hover:bg-green-700 shadow-xl shadow-green-900/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  }`}
              >
                {selectedSeat ? `Reserve Seat ${selectedSeat}` : 'Choose a Seat'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Booking;
