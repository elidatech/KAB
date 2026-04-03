
import { Bus, BusRoute, Driver, Schedule, User, UserRole, Enrollment, Booking, UserSettings } from '../types';
import { BUSES, ROUTES, DRIVERS, SCHEDULES, MOCK_USER, MOCK_ENROLLMENTS } from '../constants';
import { getSupabase, TABLES } from './supabase';

const STORAGE_KEY = 'kuts_data_v1';
const USER_SETTINGS_STORAGE_KEY = 'kuts_user_settings_v1';

interface AppState {
  users: User[];
  buses: Bus[];
  routes: BusRoute[];
  drivers: Driver[];
  schedules: Schedule[];
  enrollments: Enrollment[];
  bookings: Booking[];
  userSettings: Map<string, UserSettings>;
}

class Store {
  private state: AppState;
  private supabase = getSupabase();
  private pendingRoute: { origin: string, destination: string } | null = null;

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    const savedSettings = localStorage.getItem(USER_SETTINGS_STORAGE_KEY);
    
    if (saved) {
      this.state = JSON.parse(saved);
    } else {
      this.state = {
        users: [MOCK_USER],
        buses: BUSES,
        routes: ROUTES,
        drivers: DRIVERS,
        schedules: SCHEDULES,
        enrollments: MOCK_ENROLLMENTS,
        bookings: [],
        userSettings: new Map()
      };
      this.save();
    }

    // Initialize userSettings Map
    if (!this.state.userSettings) {
      this.state.userSettings = new Map();
    } else if (!(this.state.userSettings instanceof Map)) {
      this.state.userSettings = new Map(Object.entries(this.state.userSettings));
    }

    // Load user settings from localStorage
    if (savedSettings) {
      const settingsObj = JSON.parse(savedSettings);
      this.state.userSettings = new Map(Object.entries(settingsObj));
    }

    // Try to sync with Supabase if available
    this.syncWithSupabase();
  }

  private async syncWithSupabase() {
    if (!this.supabase) return;

    try {
      // Fetch initial data from Supabase
      const { data: buses } = await this.supabase.from(TABLES.BUSES).select('*');
      const { data: bookings } = await this.supabase.from(TABLES.BOOKINGS).select('*');

      if (buses) this.state.buses = buses;
      if (bookings) this.state.bookings = bookings;

      this.save();
    } catch (error) {
      console.error('Supabase sync failed:', error);
    }
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    
    // Save user settings separately
    const settingsObj = Object.fromEntries(this.state.userSettings);
    localStorage.setItem(USER_SETTINGS_STORAGE_KEY, JSON.stringify(settingsObj));
    
    window.dispatchEvent(new CustomEvent('kuts-store-update'));
  }

  // Getters
  getBuses = () => this.state.buses;
  getDrivers = () => this.state.drivers;
  getRoutes = () => this.state.routes;
  getSchedules = () => this.state.schedules;
  getBookings = (userId?: string) => userId ? this.state.bookings.filter(b => b.userId === userId) : this.state.bookings;

  // User Settings Methods
  getUserSettings = async (userId: string): Promise<UserSettings | null> => {
    // Check local cache first
    if (this.state.userSettings.has(userId)) {
      const settings = this.state.userSettings.get(userId)!;
      // Load profile picture from localStorage if not set
      if (!settings.profile.avatarUrl) {
        const storedPic = localStorage.getItem(`profile_picture_${userId}`);
        if (storedPic) {
          settings.profile.avatarUrl = storedPic;
        }
      }
      return settings;
    }

    // Try to fetch from Supabase
    if (this.supabase) {
      try {
        const { data, error } = await this.supabase
          .from('user_settings')
          .select('*')
          .eq('user_id', userId)
          .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
          console.error('Error fetching user settings:', error);
        }

        if (data) {
          const settings: UserSettings = {
            id: data.id,
            userId: data.user_id,
            profile: {
              name: data.profile_name || '',
              studentId: data.profile_student_id || '',
              department: data.profile_department || '',
              contact: data.profile_contact || '',
              avatarUrl: data.profile_avatar_url || undefined,
              customFields: Array.isArray(data.profile_custom_fields) ? data.profile_custom_fields : []
            },
            notifications: {
              sms: data.notifications_sms ?? true,
              bookings: data.notifications_bookings ?? true,
              emergency: data.notifications_emergency ?? true
            },
            privacy: {
              tracking: data.privacy_tracking ?? true,
              analytics: data.privacy_analytics ?? false
            },
            regional: {
              language: data.regional_language || 'English',
              timeFormat: data.regional_time_format || '12h'
            },
            updatedAt: data.updated_at
          };
          
          this.state.userSettings.set(userId, settings);
          this.save();
          return settings;
        }
      } catch (error) {
        console.error('Supabase user settings fetch failed:', error);
      }
    }

    return null;
  };

  saveUserSettings = async (userId: string, settings: UserSettings): Promise<boolean> => {
    // Include local profile picture if available
    const storedPic = localStorage.getItem(`profile_picture_${userId}`);
    if (storedPic && !settings.profile.avatarUrl) {
      settings.profile.avatarUrl = storedPic;
    }

    // Save to local cache
    this.state.userSettings.set(userId, { ...settings, updatedAt: new Date().toISOString() });
    this.save();

    // Try to sync with Supabase
    if (this.supabase) {
      try {
        const { data: existing } = await this.supabase
          .from('user_settings')
          .select('id')
          .eq('user_id', userId)
          .single();

        const payload = {
          user_id: userId,
          profile_name: settings.profile.name,
          profile_student_id: settings.profile.studentId,
          profile_department: settings.profile.department,
          profile_contact: settings.profile.contact,
          profile_avatar_url: settings.profile.avatarUrl,
          notifications_sms: settings.notifications.sms,
          notifications_bookings: settings.notifications.bookings,
          notifications_emergency: settings.notifications.emergency,
          privacy_tracking: settings.privacy.tracking,
          privacy_analytics: settings.privacy.analytics,
          regional_language: settings.regional.language,
          regional_time_format: settings.regional.timeFormat,
          updated_at: new Date().toISOString()
        };

        if (existing) {
          // Update existing
          await this.supabase
            .from('user_settings')
            .update(payload)
            .eq('user_id', userId);
        } else {
          // Insert new
          await this.supabase
            .from('user_settings')
            .insert([payload]);
        }

        return true;
      } catch (error) {
        console.error('Error saving user settings to Supabase:', error);
        // Still return true since it's saved locally
        return true;
      }
    }

    return true;
  };

  // Profile Picture Upload
  uploadProfilePicture = async (userId: string, file: File): Promise<string | null> => {
    if (!this.supabase) {
      // Local fallback: convert to base64 and store in localStorage
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = reader.result as string;
          localStorage.setItem(`profile_picture_${userId}`, base64);
          resolve(base64);
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
    }

    try {
      // Validate file type and size
      if (!file.type.startsWith('image/')) {
        throw new Error('File must be an image');
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        throw new Error('File size must be less than 5MB');
      }

      // Create unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/profile_${Date.now()}.${fileExt}`;

      // Upload to Supabase storage
      const { data, error } = await this.supabase.storage
        .from('profile-pictures')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Upload error:', error);
        return null;
      }

      // Get public URL
      const { data: { publicUrl } } = this.supabase.storage
        .from('profile-pictures')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Profile picture upload failed:', error);
      return null;
    }
  };

  // Pending Route Logic
  setPendingRoute = (origin: string, destination: string) => {
    this.pendingRoute = { origin, destination };
    this.save(); // Triggers event
  };
  getPendingRoute = () => this.pendingRoute;
  clearPendingRoute = () => {
    this.pendingRoute = null;
    this.save();
  };

  // Fleet Actions
  addBus = async (bus: Omit<Bus, 'id'>) => {
    const newBus = { ...bus, id: 'b' + Date.now() };
    this.state.buses.push(newBus);
    this.save();

    if (this.supabase) {
      await this.supabase.from(TABLES.BUSES).insert([newBus]);
    }

    return newBus;
  };

  updateBusStatus = async (id: string, status: Bus['status'], fuelLevel?: number) => {
    const bus = this.state.buses.find(b => b.id === id);
    if (bus) {
      bus.status = status;
      if (fuelLevel !== undefined) bus.fuelLevel = fuelLevel;
      this.save();

      if (this.supabase) {
        await this.supabase.from(TABLES.BUSES).update({ status, fuelLevel }).eq('id', id);
      }
    }
  };

  // Driver Actions
  updateDriverStatus = async (id: string, status: Driver['status']) => {
    const driver = this.state.drivers.find(d => d.id === id);
    if (driver) {
      driver.status = status;
      this.save();

      if (this.supabase) {
        await this.supabase.from(TABLES.DRIVERS).update({ status }).eq('id', id);
      }
    }
  };

  addDriver = async (driver: Omit<Driver, 'id'>) => {
    const newDriver: Driver = { ...driver, id: 'd' + Date.now() };
    this.state.drivers.push(newDriver);
    this.save();

    if (this.supabase) {
      await this.supabase.from(TABLES.DRIVERS).insert([newDriver]);
    }

    return newDriver;
  };

  addSchedule = async (schedule: Omit<Schedule, 'id' | 'status'>) => {
    const newSchedule: Schedule = {
      ...schedule,
      id: 's' + Date.now(),
      status: 'ON_TIME',
    };
    this.state.schedules.push(newSchedule);
    this.save();

    if (this.supabase) {
      await this.supabase.from(TABLES.SCHEDULES).insert([newSchedule]);
    }

    return newSchedule;
  };

  // Booking Actions
  
  // Check if user already has a booking for a specific schedule
  userHasBookingForSchedule = (userId: string, scheduleId: string): boolean => {
    return this.state.bookings.some(
      b => b.userId === userId && b.scheduleId === scheduleId && b.status === 'CONFIRMED'
    );
  };

  // Get user's active bookings
  getUserActiveBookings = (userId: string): Booking[] => {
    return this.state.bookings.filter(
      b => b.userId === userId && b.status === 'CONFIRMED'
    );
  };

  createBooking = async (userId: string, scheduleId: string) => {
    const schedule = this.state.schedules.find(s => s.id === scheduleId);
    
    // Prevent double booking: check if user already has a booking for this schedule
    if (this.userHasBookingForSchedule(userId, scheduleId)) {
      console.warn(`User ${userId} already has a booking for schedule ${scheduleId}`);
      return null;
    }

    if (schedule && schedule.availableSeats > 0) {
      const newBooking: Booking = {
        id: 'bk' + Date.now(),
        userId,
        scheduleId,
        routeId: schedule.routeId,
        bookingTime: new Date().toISOString(),
        seatNumber: (schedule.totalSeats - schedule.availableSeats + 1).toString(),
        status: 'CONFIRMED'
      };

      this.state.bookings.push(newBooking);
      schedule.availableSeats -= 1;
      this.save();

      if (this.supabase) {
        await this.supabase.from(TABLES.BOOKINGS).insert([newBooking]);
        await this.supabase.from(TABLES.SCHEDULES).update({ availableSeats: schedule.availableSeats }).eq('id', scheduleId);
      }

      return newBooking;
    }
    return null;
  };

  // Cancel a booking and restore available seats
  cancelBooking = async (bookingId: string): Promise<boolean> => {
    const bookingIndex = this.state.bookings.findIndex(b => b.id === bookingId);
    if (bookingIndex === -1) return false;

    const booking = this.state.bookings[bookingIndex];
    const schedule = this.state.schedules.find(s => s.id === booking.scheduleId);

    if (schedule) {
      // Update booking status
      booking.status = 'CANCELLED';
      // Restore available seats
      schedule.availableSeats += 1;

      this.save();

      if (this.supabase) {
        await this.supabase.from(TABLES.BOOKINGS).update({ status: 'CANCELLED' }).eq('id', bookingId);
        await this.supabase.from(TABLES.SCHEDULES).update({ availableSeats: schedule.availableSeats }).eq('id', booking.scheduleId);
      }

      return true;
    }

    return false;
  };

  // Stats Logic
  getStats = () => {
    const totalBuses = this.state.buses.length;
    const operationalBuses = this.state.buses.filter(b => b.status === 'OPERATIONAL').length;
    const totalBookings = this.state.bookings.length;
    const avgFuel = totalBuses > 0 ? this.state.buses.reduce((acc, b) => acc + b.fuelLevel, 0) / totalBuses : 0;

    return { totalBuses, operationalBuses, totalBookings, avgFuel };
  };
}

export const kutsStore = new Store();
