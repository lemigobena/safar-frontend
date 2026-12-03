export type UserRole =
  | 'STATION_OPERATOR'
  | 'STATION_ADMIN'
  | 'PASSENGER'
  | 'DRIVER'
  | 'MINISTRY_OFFICER'
  | 'SYSTEM_ADMIN';

export type Language = 'EN' | 'AM' | 'AO';

export type TripStatus =
  | 'Announced'
  | 'Boarding'
  | 'Approved'
  | 'Departed'
  | 'Arrived'
  | 'Delayed'
  | 'Rejected'
  | 'Cancelled';

export type BookingChannel = 'Web' | 'Mobile' | 'USSD' | 'Walk-in';

export type PaymentStatus = 'Paid' | 'Pending' | 'Refund Pending' | 'Refunded';

export interface SeatLock {
  id: string;
  tripId: string;
  seatNo: number;
  lockedBy: string;
  expiresAtMs: number;
}

export interface Station {
  id: string;
  name: string;
  city: string;
  region: string;
  status: 'Active' | 'Inactive';
}

export interface Route {
  id: string;
  originStationId: string;
  destStationId: string;
  originName: string;
  destName: string;
  stops: string[];
  officialFare: number;
  distanceKm: number;
}

export interface Driver {
  id: string;
  nationalId: string;
  name: string;
  phone: string;
  licenseNo: string;
  licenseExpiry: string;
  association: string;
  registeredByOperatorId: string;
  status: 'Active' | 'Suspended';
}

export interface Vehicle {
  id: string;
  driverId: string;
  plateNo: string;
  vehicleType: 'Bus' | 'Minibus' | 'Car';
  seatCapacity: number;
  permitNo: string;
  permitExpiry: string;
}

export interface Reservation {
  id: string;
  tripId: string;
  passengerName: string;
  passengerPhone: string;
  seatNo: number;
  boardingPoint: string;
  channel: BookingChannel;
  bookingCode: string;
  paymentMethod: 'Mobile Money' | 'Operator Cash (Walk-in)';
  paymentStatus: PaymentStatus;
  amount: number;
  createdAt: string;
  status: 'Confirmed' | 'Cancelled';
}

export interface Trip {
  id: string;
  routeId: string;
  stationId: string;
  driverId: string;
  vehicleId: string;
  plannedDeparture: string;
  actualDeparture?: string;
  delayNote?: string;
  status: TripStatus;
  isFlagged: boolean;
  flagReason?: string;
  approvalCode?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
}

export interface TripRequest {
  id: string;
  routeId: string;
  passengerName: string;
  passengerPhone: string;
  preferredWindow: string;
  seatCount: number;
  direction: 'Outbound' | 'Return';
  createdAt: string;
}

export interface StationOperatorAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  stationId: string;
  role: 'STATION_OPERATOR' | 'STATION_ADMIN' | 'MINISTRY_OFFICER';
  status: 'Active' | 'Inactive';
  registeredBy: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  entityType: 'Trip' | 'Driver' | 'Reservation' | 'Payment' | 'Route' | 'Operator';
  entityId: string;
  action: string;
  oldValue: string;
  newValue: string;
  actorName: string;
  actorRole: UserRole;
  channel: BookingChannel | 'System';
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  recipientRole: UserRole;
  title: string;
  message: string;
  channel: 'SMS' | 'App' | 'Web';
  language: Language;
  timestamp: string;
  read: boolean;
}
