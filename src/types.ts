
export enum UserRole {
  STUDENT = 'STUDENT',
  STAFF = 'STAFF',
  ADMIN = 'ADMIN',
  TRANSPORT_MANAGER = 'TRANSPORT_MANAGER',
  SECURITY = 'SECURITY'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  enrollmentStatus?: 'APPROVED' | 'PENDING' | 'NONE';
}

export interface Bus {
  id: string;
  plateNumber: string;
  model: string;
  capacity: number;
  status: 'OPERATIONAL' | 'MAINTENANCE' | 'BREAKDOWN';
  fuelLevel: number;
}

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  phoneNumber: string;
  status: 'ACTIVE' | 'OFF_DUTY';
  avatarUrl: string;
  rating: number;
}

export interface RouteStop {
  id: string;
  name: string;
  estimatedArrivalTime: string;
}

export interface BusRoute {
  id: string;
  name: string;
  origin: string;
  destination: string;
  stops: RouteStop[];
  durationMinutes: number;
  type: 'ALL' | 'MORNING' | 'EVENING' | 'CIRCULAR' | 'CAMPUS_TO_TOWN' | 'MEDICAL_SCHOOL' | 'HOSTEL_SHUTTLE' | 'INTER_DISTRICT' | 'SPECIAL_EVENT';
}

export interface Schedule {
  id: string;
  routeId: string;
  busId: string;
  driverId: string;
  departureTime: string;
  availableSeats: number;
  totalSeats: number;
  status: 'ON_TIME' | 'DELAYED' | 'DEPARTED';
}

export interface Enrollment {
  id: string;
  userId: string;
  routeId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  appliedDate: string;
  priorityReason: string;
}

export interface BoardingLog {
  id: string;
  userId: string;
  scheduleId: string;
  boardingTime: string;
  location: string;
}

export interface Booking {
  id: string;
  userId: string;
  scheduleId: string;
  routeId: string;
  bookingTime: string;
  seatNumber: string;
  status: 'CONFIRMED' | 'CANCELLED';
}

export interface ProfileCustomField {
  key: string;
  label: string;
  value: string;
}

export interface UserSettings {
  id: string;
  userId: string;
  profile: {
    name: string;
    studentId: string;
    department: string;
    contact: string;
    avatarUrl?: string;
    customFields?: ProfileCustomField[];
  };
  notifications: {
    sms: boolean;
    bookings: boolean;
    emergency: boolean;
  };
  privacy: {
    tracking: boolean;
    analytics: boolean;
  };
  regional: {
    language: string;
    timeFormat: string;
  };
  updatedAt: string;
}
