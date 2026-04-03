import React, { useState, useEffect } from 'react';
import { kutsStore } from '../services/store';
import { ICONS, ROUTES, DRIVERS, BUSES } from '../constants';
import { Booking, Schedule } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

const BookingManagement: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>(kutsStore.getBookings());
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'CONFIRMED' | 'CANCELLED'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setBookings([...kutsStore.getBookings()]);
    };
    window.addEventListener('kuts-store-update', sync);
    return () => window.removeEventListener('kuts-store-update', sync);
  }, []);

  const handleCancelBooking = async (bookingId: string) => {
    const success = await kutsStore.cancelBooking(bookingId);
    if (success) {
      setConfirmCancel(null);
      setSelectedBooking(null);
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesStatus = filterStatus === 'ALL' || booking.status === filterStatus;
    const matchesSearch = 
      booking.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.userId.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === 'CONFIRMED').length,
    cancelled: bookings.filter(b => b.status === 'CANCELLED').length
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header & Statistics */}
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white">Booking Management</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Monitor and control all student seat reservations across the system.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Total Bookings</p>
                <p className="text-4xl font-black text-slate-800 dark:text-white">{stats.total}</p>
              </div>
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl text-blue-600 dark:text-blue-400">
                <ICONS.Route />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Confirmed</p>
                <p className="text-4xl font-black text-green-600">{stats.confirmed}</p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-2xl text-green-600 dark:text-green-400">
                <ICONS.CheckCircle />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Cancelled</p>
                <p className="text-4xl font-black text-red-600">{stats.cancelled}</p>
              </div>
              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-2xl text-red-600 dark:text-red-400">
                <ICONS.X />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="w-full sm:flex-1 relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <ICONS.Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search by booking ID or user ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-white focus:ring-2 focus:ring-green-600 focus:border-transparent outline-none"
          />
        </div>

        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl gap-1">
          {(['ALL', 'CONFIRMED', 'CANCELLED'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
                filterStatus === status
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              {status === 'ALL' ? 'All' : status === 'CONFIRMED' ? 'Active' : 'Cancelled'}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table */}
      <div className="w-full overflow-x-auto">
        {filteredBookings.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800">
            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <ICONS.FileCheck />
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-bold">No bookings match your search.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBookings.map((booking, idx) => {
              const schedule = kutsStore.getSchedules().find(s => s.id === booking.scheduleId);
              const route = ROUTES.find(r => r.id === booking.routeId);

              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  onClick={() => setSelectedBooking(booking)}
                  className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group"
                >
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center">
                    <div className="col-span-1">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Booking ID</p>
                      <p className="text-sm font-black text-slate-800 dark:text-white font-mono">{booking.id}</p>
                    </div>

                    <div className="col-span-1">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Student</p>
                      <p className="text-sm font-black text-slate-800 dark:text-white">{booking.userId}</p>
                    </div>

                    <div className="col-span-1">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Route</p>
                      <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{route?.name || 'Unknown'}</p>
                    </div>

                    <div className="col-span-1">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Seat Number</p>
                      <p className="text-sm font-black text-slate-800 dark:text-white">{booking.seatNumber}</p>
                    </div>

                    <div className="col-span-1">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Status</p>
                      <div className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        booking.status === 'CONFIRMED'
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                      }`}>
                        {booking.status}
                      </div>
                    </div>

                    <div className="col-span-1 flex justify-end gap-2">
                      {booking.status === 'CONFIRMED' && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmCancel(booking.id);
                          }}
                          className="px-4 py-2 text-[10px] font-black bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/40 rounded-lg uppercase tracking-widest transition-all"
                        >
                          Cancel
                        </motion.button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation Modals */}
      <AnimatePresence>
        {confirmCancel && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmCancel(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white dark:bg-slate-900 rounded-[3rem] p-8 shadow-2xl max-w-sm border border-white/10"
            >
              <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Cancel Booking?</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium">
                Are you sure you want to cancel booking <span className="font-black text-slate-900 dark:text-white">{confirmCancel}</span>? The seat will be returned to available inventory.
              </p>

              <div className="flex gap-4">
                <button
                  onClick={() => setConfirmCancel(null)}
                  className="flex-1 px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                >
                  Keep Booking
                </button>
                <button
                  onClick={() => {
                    handleCancelBooking(confirmCancel);
                  }}
                  className="flex-1 px-6 py-3 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-red-700 shadow-lg shadow-red-900/20 transition-all"
                >
                  Confirm Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BookingManagement;
