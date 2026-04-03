
import React, { useState } from 'react';
import { ICONS, ROUTES, SCHEDULES } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';
import { Schedule, BusRoute } from '../types';

const ScheduleCalendar: React.FC = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [customEvents, setCustomEvents] = useState<{ id: string; date: string; title: string; type: 'CAMPUS' | 'FUNCTIONAL' }[]>([]);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newEventTitle, setNewEventTitle] = useState('');
    const [newEventType, setNewEventType] = useState<'CAMPUS' | 'FUNCTIONAL'>('CAMPUS');

    const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const isSameDay = (d1: Date, d2: Date) => {
        return d1.getDate() === d2.getDate() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getFullYear() === d2.getFullYear();
    };

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const totalDays = daysInMonth(year, month);
    const firstDay = firstDayOfMonth(year, month);

    const days = [];
    for (let i = 0; i < firstDay; i++) {
        days.push(null);
    }
    for (let i = 1; i <= totalDays; i++) {
        days.push(new Date(year, month, i));
    }

    // Mock logic: schedules are "active" every day in this demo, but functional trips are Wed/Fri
    const getEventsForDay = (date: Date) => {
        const dayOfWeek = date.getDay();
        const events: { type: string, name: string }[] = [];

        // Campus routes run daily
        events.push({ type: 'CAMPUS', name: 'Regular Routes' });

        // Functional trips on specific mock days
        if (dayOfWeek === 3 || dayOfWeek === 5) {
            events.push({ type: 'FUNCTIONAL', name: 'Inter-District Workshop' });
        }

        // Custom events created via the button
        const dateKey = date.toISOString().split('T')[0];
        const customForDay = customEvents.filter((evt) => evt.date === dateKey);
        customForDay.forEach((evt) => {
            events.push({ type: evt.type, name: evt.title });
        });

        return events;
    };

    return (
        <div className="animate-fadeIn">
            <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-white">Schedule Calendar</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-sm md:text-base">Visualize university transport events and timelines.</p>
                </div>
                <div className="flex items-center gap-3 bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                    <button onClick={prevMonth} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-500">
                        <ICONS.Settings size={18} className="rotate-180" />
                    </button>
                    <span className="font-black text-sm uppercase tracking-widest px-4 text-slate-700 dark:text-slate-200">
                        {monthNames[month]} {year}
                    </span>
                    <button onClick={nextMonth} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-500">
                        <ICONS.Settings size={18} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-7 gap-8">
                {/* Calendar Grid */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-[3rem] p-8 shadow-sm border border-slate-100 dark:border-slate-800">
                    <div className="grid grid-cols-7 gap-2 mb-4">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest py-2">
                                {day}
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-2">
                        {days.map((date, idx) => (
                            <div key={idx} className="aspect-square">
                                {date ? (
                                    <button
                                        onClick={() => setSelectedDate(date)}
                                        className={`w-full h-full rounded-2xl md:rounded-3xl border-2 transition-all flex flex-col items-center justify-center relative group ${isSameDay(date, selectedDate)
                                                ? 'bg-green-700 border-green-700 text-white shadow-xl shadow-green-900/20'
                                                : isSameDay(date, new Date())
                                                    ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
                                                    : 'bg-white dark:bg-slate-900 border-transparent hover:border-slate-200 dark:hover:border-slate-800 text-slate-700 dark:text-slate-300'
                                            }`}
                                    >
                                        <span className="text-sm md:text-lg font-black">{date.getDate()}</span>
                                        <div className="mt-1 flex gap-1">
                                            {getEventsForDay(date).map((event, eIdx) => (
                                                <div
                                                    key={eIdx}
                                                    className={`w-1 h-1 rounded-full ${event.type === 'CAMPUS' ? 'bg-green-500' : 'bg-blue-500'
                                                        } ${isSameDay(date, selectedDate) ? 'bg-white' : ''}`}
                                                />
                                            ))}
                                        </div>
                                    </button>
                                ) : (
                                    <div className="w-full h-full" />
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Day Details */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-black text-slate-800 dark:text-white uppercase tracking-widest text-xs">
                                {selectedDate.toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}
                            </h3>
                            <ICONS.Calendar size={16} className="text-green-600" />
                        </div>

                        <div className="space-y-4">
                            {getEventsForDay(selectedDate).length === 0 ? (
                                <p className="text-slate-400 text-xs font-bold text-center py-8">No events scheduled</p>
                            ) : (
                                getEventsForDay(selectedDate).map((event, idx) => (
                                    <div key={idx} className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 group hover:border-green-200 dark:hover:border-green-800 transition-all">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2 h-2 rounded-full ${event.type === 'CAMPUS' ? 'bg-green-500' : 'bg-blue-500'}`} />
                                            <p className="font-black text-xs text-slate-700 dark:text-slate-200">{event.name}</p>
                                        </div>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
                                            {event.type === 'CAMPUS' ? 'Daily Morning/Evening' : 'Authorized Trip'}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">
                                <span>Legend</span>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                    <span className="text-[10px] font-black text-slate-600 dark:text-slate-400">Campus Route</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                                    <span className="text-[10px] font-black text-slate-600 dark:text-slate-400">Functional Event</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="w-full py-5 bg-slate-900 dark:bg-slate-800 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-xl shadow-slate-900/10 hover:shadow-2xl transition-all"
                    >
                        Create New Event
                    </button>

                    {isCreateModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                            <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-black text-slate-800 dark:text-white">New Schedule Event</h3>
                                    <button
                                        onClick={() => setIsCreateModalOpen(false)}
                                        className="text-slate-500 hover:text-slate-700"
                                    >
                                        ✕
                                    </button>
                                </div>

                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        const dateKey = selectedDate.toISOString().split('T')[0];
                                        if (!newEventTitle.trim()) return;

                                        setCustomEvents((prev) => [
                                            ...prev,
                                            {
                                                id: `evt_${Date.now()}`,
                                                date: dateKey,
                                                title: newEventTitle,
                                                type: newEventType,
                                            },
                                        ]);

                                        setNewEventTitle('');
                                        setNewEventType('CAMPUS');
                                        setIsCreateModalOpen(false);
                                    }}
                                    className="space-y-4"
                                >
                                    <label className="block text-xs font-black uppercase tracking-widest text-slate-500">Event Name</label>
                                    <input
                                        type="text"
                                        value={newEventTitle}
                                        onChange={(e) => setNewEventTitle(e.target.value)}
                                        className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-green-500 outline-none"
                                        placeholder="e.g., Research Conference Shuttle"
                                        required
                                    />

                                    <label className="block text-xs font-black uppercase tracking-widest text-slate-500">Event Type</label>
                                    <select
                                        value={newEventType}
                                        onChange={(e) => setNewEventType(e.target.value as 'CAMPUS' | 'FUNCTIONAL')}
                                        className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-green-500 outline-none"
                                    >
                                        <option value="CAMPUS">Campus Route</option>
                                        <option value="FUNCTIONAL">Functional Event</option>
                                    </select>

                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setIsCreateModalOpen(false)}
                                            className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-black"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-4 py-2 rounded-xl bg-green-700 text-white font-black"
                                        >
                                            Add Event
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ScheduleCalendar;
