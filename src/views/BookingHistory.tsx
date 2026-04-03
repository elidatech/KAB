import React, { useState, useEffect } from 'react';
import { kutsStore } from '../services/store';
import { ICONS, ROUTES } from '../constants';
import { Booking } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface BookingHistoryProps {
  userId: string;
}

const BookingHistory: React.FC<BookingHistoryProps> = ({ userId }) => {
  const [bookings, setBookings] = useState<Booking[]>(kutsStore.getBookings(userId));
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'CONFIRMED' | 'CANCELLED'>('ALL');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<string | null>(null);
  const [cancelSuccess, setCancelSuccess] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setBookings([...kutsStore.getBookings(userId)]);
    };
    window.addEventListener('kuts-store-update', sync);
    return () => window.removeEventListener('kuts-store-update', sync);
  }, [userId]);

  const handleCancelBooking = async (bookingId: string) => {
    const success = await kutsStore.cancelBooking(bookingId);
    if (success) {
      setConfirmCancel(null);
      setCancelSuccess(bookingId);
      setTimeout(() => setCancelSuccess(null), 3000);
    }
  };

  const filteredBookings = bookings.filter(booking => {
    if (filterStatus === 'ALL') return true;
    return booking.status === filterStatus;
  });

  const stats = {
    total: bookings.length,
    confirmed: bookings.filter(b => b.status === 'CONFIRMED').length,
    cancelled: bookings.filter(b => b.status === 'CANCELLED').length
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-white">My Bookings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">View your seat reservations and cancel bookings before departure.</p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Active</p>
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

      {/* Filter Tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl gap-1 w-fit">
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

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800">
            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <ICONS.FileCheck />
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-bold">
              {filterStatus === 'ALL' ? 'You have no bookings yet.' : `No ${filterStatus.toLowerCase()} bookings.`}
            </p>
          </div>
        ) : (
          filteredBookings.map((booking, idx) => {
            const route = ROUTES.find(r => r.id === booking.routeId);
            const bookingDate = new Date(booking.bookingTime);

            return (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border transition-all ${
                  cancelSuccess === booking.id
                    ? 'border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-900/10'
                    : 'border-slate-100 dark:border-slate-800 hover:shadow-lg hover:-translate-y-1'
                } shadow-sm group`}
              >
                <div className="space-y-6">
                  {/* Header Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-2xl font-black text-slate-800 dark:text-white">{route?.name}</h3>
                        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          booking.status === 'CONFIRMED'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                        }`}>
                          {booking.status}
                        </div>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest">
                        Booked on {bookingDate.toLocaleDateString()} at {bookingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                    <div>
                      <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Seat Number</p>
                      <p className="text-2xl font-black text-slate-800 dark:text-white">{booking.seatNumber}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Route</p>
                      <p className="text-sm font-bold text-slate-800 dark:text-white">From {route?.origin}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">To</p>
                      <p className="text-sm font-bold text-slate-800 dark:text-white">{route?.destination}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Booking ID</p>
                      <p className="text-xs font-mono font-black text-slate-800 dark:text-white truncate">{booking.id}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {booking.status === 'CONFIRMED' && (
                    <div className="flex gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setConfirmCancel(booking.id)}
                        className="flex-1 py-4 px-6 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-2xl font-black uppercase tracking-widest transition-all"
                      >
                        <ICONS.X className="inline mr-2" size={16} />
                        Cancel Booking
                      </motion.button>
                    </div>
                  )}

                  {cancelSuccess === booking.id && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-green-100 dark:bg-green-900/20 border border-green-200 dark:border-green-900 rounded-xl"
                    >
                      <p className="text-sm font-bold text-green-700 dark:text-green-400">✓ Booking cancelled successfully. Your seat has been released.</p>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Confirmation Modal */}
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
              <div className="mb-6">
                <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ICONS.AlertCircle className="text-red-600 dark:text-red-400" size={32} />
                </div>
                <h3 className="text-2xl font-black text-slate-800 dark:text-white text-center">Cancel Booking?</h3>
              </div>

              <p className="text-slate-500 dark:text-slate-400 text-center mb-8 font-medium leading-relaxed">
                Are you sure you want to cancel this booking? You can book another seat later if needed.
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
                  Cancel It
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BookingHistory;
