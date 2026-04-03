
import {
  LayoutDashboard,
  Bus as BusIcon,
  Users,
  Route,
  Calendar,
  Map,
  Image,
  History,
  User as UserIcon,
  Settings,
  Bell,
  Search,
  Sparkles,
  ArrowRight,
  FileCheck,
  FileText,
  Scan,
  Phone,
  Star,
  Zap,
  CheckCircle,
  AlertCircle,
  X
} from 'lucide-react';
import { Bus, BusRoute, Driver, Schedule, User, UserRole, Enrollment, BoardingLog } from './types';

export const ICONS = {
  Dashboard: LayoutDashboard,
  Bus: BusIcon,
  Users,
  Route,
  Calendar,
  Map,
  Image,
  History,
  User: UserIcon,
  Settings,
  Bell,
  Search,
  Sparkles,
  ArrowRight,
  FileCheck,
  FileText,
  Scanner: Scan,
  Phone,
  Star,
  Zap,
  CheckCircle,
  AlertCircle,
  X
};

export const ASSET_PATHS = {
  LOGO: '/assets/Kabale-University-Website-Logo-2.jpg',
  USER_PROFILE: 'https://picsum.photos/seed/kuts/200/200'
};

export const ROUTES: BusRoute[] = [
  {
    id: 'r1',
    name: 'Main Campus - Town',
    origin: 'Main Campus',
    destination: 'Town Center',
    stops: [
      { id: 's1-1', name: 'Main Gate', estimatedArrivalTime: '08:00 AM' },
      { id: 's1-2', name: 'Library', estimatedArrivalTime: '08:10 AM' },
      { id: 's1-3', name: 'Town Center', estimatedArrivalTime: '08:20 AM' }
    ],
    durationMinutes: 20,
    type: 'CAMPUS_TO_TOWN'
  },
  {
    id: 'r2',
    name: 'Main Campus - Medical School',
    origin: 'Main Campus',
    destination: 'Medical School',
    stops: [
      { id: 's2-1', name: 'Main Gate', estimatedArrivalTime: '09:30 AM' },
      { id: 's2-2', name: 'Science Block', estimatedArrivalTime: '09:45 AM' },
      { id: 's2-3', name: 'Medical School', estimatedArrivalTime: '10:00 AM' }
    ],
    durationMinutes: 30,
    type: 'MEDICAL_SCHOOL'
  },
  {
    id: 'r3',
    name: 'Hostel Shuttle',
    origin: 'Hall A',
    destination: 'Main Gate',
    stops: [
      { id: 's3-1', name: 'Hall A', estimatedArrivalTime: '07:30 AM' },
      { id: 's3-2', name: 'Hall B', estimatedArrivalTime: '07:35 AM' },
      { id: 's3-3', name: 'Main Gate', estimatedArrivalTime: '07:45 AM' }
    ],
    durationMinutes: 15,
    type: 'HOSTEL_SHUTTLE'
  },
  {
    id: 'r4',
    name: 'Kabale - Mbarara (Workshop)',
    origin: 'Main Campus',
    destination: 'Mbarara University',
    stops: [
      { id: 's4-1', name: 'Kabale Main Gate', estimatedArrivalTime: '06:00 AM' },
      { id: 's4-2', name: 'Ntungamo Stop', estimatedArrivalTime: '07:30 AM' },
      { id: 's4-3', name: 'Mbarara City', estimatedArrivalTime: '08:30 AM' }
    ],
    durationMinutes: 150,
    type: 'INTER_DISTRICT'
  },
  {
    id: 'r5',
    name: 'Kabale - Kampala (Conference)',
    origin: 'Main Campus',
    destination: 'Kyambogo University',
    stops: [
      { id: 's5-1', name: 'Kabale Main Gate', estimatedArrivalTime: '05:00 AM' },
      { id: 's5-2', name: 'Masaka Town', estimatedArrivalTime: '10:00 AM' },
      { id: 's5-3', name: 'Kampala City', estimatedArrivalTime: '12:30 PM' }
    ],
    durationMinutes: 450,
    type: 'INTER_DISTRICT'
  },
];

export const BUSES: Bus[] = [
  { id: 'b1', plateNumber: 'UBA 123X', model: 'Isuzu Coaster', capacity: 30, status: 'OPERATIONAL', fuelLevel: 85 },
  { id: 'b2', plateNumber: 'UBB 456Y', model: 'Toyota Hiace', capacity: 14, status: 'OPERATIONAL', fuelLevel: 45 },
  { id: 'b3', plateNumber: 'UBC 789Z', model: 'Isuzu Coaster', capacity: 30, status: 'MAINTENANCE', fuelLevel: 10 },
];

export const DRIVERS: Driver[] = [
  { id: 'd1', name: 'Mugisha John', licenseNumber: 'DL12345', phoneNumber: '+256 701 000001', status: 'ACTIVE', avatarUrl: 'https://i.pravatar.cc/150?u=d1', rating: 4.8 },
  { id: 'd2', name: 'Atwine Sarah', licenseNumber: 'DL67890', phoneNumber: '+256 701 000002', status: 'ACTIVE', avatarUrl: 'https://i.pravatar.cc/150?u=d2', rating: 4.9 },
];

export const SCHEDULES: Schedule[] = [
  { id: 's1', routeId: 'r1', busId: 'b1', driverId: 'd1', departureTime: '08:00 AM', availableSeats: 12, totalSeats: 30, status: 'ON_TIME' },
  { id: 's2', routeId: 'r2', busId: 'b2', driverId: 'd2', departureTime: '09:30 AM', availableSeats: 5, totalSeats: 14, status: 'ON_TIME' },
  { id: 's3', routeId: 'r4', busId: 'b1', driverId: 'd1', departureTime: '06:00 AM', availableSeats: 20, totalSeats: 30, status: 'ON_TIME' },
  { id: 's4', routeId: 'r5', busId: 'b3', driverId: 'd2', departureTime: '05:00 AM', availableSeats: 15, totalSeats: 30, status: 'ON_TIME' },
  { id: 's5', routeId: 'r4', busId: 'b1', driverId: 'd1', departureTime: '09:00 AM', availableSeats: 28, totalSeats: 30, status: 'ON_TIME' },
];

export const MOCK_USER: User = {
  id: 'u1',
  name: 'Innocent Beinomugisha',
  email: 'beinomugishainnocent2001@gmail.com',
  role: UserRole.STUDENT,
  avatarUrl: 'https://i.pravatar.cc/150?u=u1',
  enrollmentStatus: 'APPROVED'
};

export const MOCK_ENROLLMENTS: Enrollment[] = [
  {
    id: 'e1',
    userId: 'u1',
    routeId: 'r1',
    status: 'APPROVED',
    appliedDate: '15 Jan 2025',
    priorityReason: 'Reside in Mwanjari, requires daily commute for early morning lectures.'
  },
  {
    id: 'e2',
    userId: 'u2',
    routeId: 'r2',
    status: 'PENDING',
    appliedDate: '02 Mar 2025',
    priorityReason: 'Medical student with clinical rotations requiring late night transport.'
  }
];

export const MOCK_BOARDING_LOGS: BoardingLog[] = [
  { id: 'l1', userId: '2021/BSE/001', scheduleId: 's1', boardingTime: '07:55 AM', location: 'Main Gate' },
  { id: 'l2', userId: '2022/BIT/045', scheduleId: 's1', boardingTime: '07:58 AM', location: 'Main Gate' },
];
