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

export type PaymentMethod = 'Telebirr' | 'CBE Birr' | 'M-Pesa' | 'Operator Cash (Walk-in)';

export type PaymentStatus = 'Paid' | 'Pending' | 'Refund Pending' | 'Refunded' | 'Failed';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  stationId?: string;
  driverId?: string;
  status: 'Active' | 'Inactive';
  registeredBy: string;
  createdAt: string;
  preferredLang: Language;
}

export interface Station {
  id: string;
  name: string;
  city: string;
  region: string;
  code: string;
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
  registeredAt: string;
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
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  providerRef?: string;
  refundReason?: string;
  amount: number;
  createdAt: string;
  lockedUntil?: string;
  status: 'Held' | 'Confirmed' | 'Cancelled';
}

export interface Trip {
  id: string;
  routeId: string;
  stationId: string;
  driverId: string;
  vehicleId: string;
  travelDate: string;
  plannedDeparture: string;
  boardingStartedAt?: string;
  actualDeparture?: string;
  arrivedAt?: string;
  delayNote?: string;
  status: TripStatus;
  isFlagged: boolean;
  flagReason?: string;
  flaggedBy?: string;
  flaggedAt?: string;
  correctionNote?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  approvalCode?: string;
  approvedBy?: string;
  approvedByRole?: UserRole;
  approvedAt?: string;
  rejectionReason?: string;
}

export interface TripRequest {
  id: string;
  routeId: string;
  passengerName: string;
  passengerPhone: string;
  travelDate: string;
  preferredWindow: string;
  seatCount: number;
  direction: 'Outbound' | 'Return';
  status: 'Open' | 'Addressed';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  entityType: 'Trip' | 'Driver' | 'Reservation' | 'Payment' | 'Route' | 'Station' | 'Account' | 'System';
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
  recipientRole: UserRole | 'ALL';
  title: string;
  message: string;
  channel: 'SMS' | 'App' | 'Web';
  language: Language;
  timestamp: string;
  read: boolean;
}

export type ReportType =
  | 'STATION'
  | 'ROUTE'
  | 'UNAPPROVED'
  | 'DEMAND'
  | 'TIMING'
  | 'PAYMENTS'
  | 'CORRECTIONS';
