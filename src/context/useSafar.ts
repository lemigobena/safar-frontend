import { createContext, useContext } from 'react';
import type {
  AuditLog,
  Driver,
  Language,
  NotificationItem,
  PaymentMethod,
  Reservation,
  Route,
  Station,
  Trip,
  TripRequest,
  UserAccount,
  UserRole,
  Vehicle,
} from '../types/safar';

export interface PersistedState {
  stations: Station[];
  routes: Route[];
  accounts: UserAccount[];
  drivers: Driver[];
  vehicles: Vehicle[];
  trips: Trip[];
  reservations: Reservation[];
  tripRequests: TripRequest[];
  auditLogs: AuditLog[];
  notifications: NotificationItem[];
  lastBackupAt: string;
}

export interface SafarContextValue extends PersistedState {
  isAuthenticated: boolean;
  currentUser: UserAccount | null;
  currentUserName: string;
  role: UserRole;
  language: Language;
  setLanguage: (l: Language) => void;
  isOffline: boolean;
  setIsOffline: (v: boolean) => void;
  authenticate: (identifier: string, password: string) => { ok: boolean; msg: string };
  loginAsRole: (r: UserRole) => void;
  loginAsAccount: (accountId: string) => void;
  logout: () => void;
  resetDemoData: () => void;
  triggerBackup: () => void;

  registerAccount: (data: {
    name: string;
    email: string;
    phone: string;
    role: 'STATION_OPERATOR' | 'STATION_ADMIN' | 'MINISTRY_OFFICER';
    stationId: string;
  }) => { ok: boolean; msg: string };
  toggleAccountStatus: (id: string) => { ok: boolean; msg: string };

  registerDriverAndVehicle: (data: {
    nationalId: string;
    name: string;
    phone: string;
    licenseNo: string;
    licenseExpiry: string;
    association: string;
    plateNo: string;
    vehicleType: 'Bus' | 'Minibus' | 'Car';
    seatCapacity: number;
    permitNo: string;
    permitExpiry: string;
  }) => { ok: boolean; msg: string };
  toggleDriverStatus: (driverId: string) => void;

  announceTrip: (data: {
    routeId: string;
    stationId: string;
    driverId: string;
    vehicleId: string;
    travelDate: string;
    plannedDeparture: string;
  }) => { ok: boolean; msg: string };

  lockSeatsForCheckout: (data: {
    tripId: string;
    seatNos: number[];
    passengerName: string;
    passengerPhone: string;
    boardingPoint: string;
    channel: 'Web' | 'Mobile' | 'USSD';
  }) => { ok: boolean; msg: string; reservationIds?: string[]; lockedUntil?: string };

  completeMobilePayment: (
    reservationIds: string[],
    method: Exclude<PaymentMethod, 'Operator Cash (Walk-in)'>
  ) => { ok: boolean; msg: string; bookingCodes?: string[] };

  releaseSeatHold: (reservationIds: string[], reason?: string) => void;

  reserveSeatSelfService: (data: {
    tripId: string;
    seatNo: number;
    passengerName: string;
    passengerPhone: string;
    boardingPoint: string;
    channel: 'Web' | 'Mobile' | 'USSD';
    method?: Exclude<PaymentMethod, 'Operator Cash (Walk-in)'>;
  }) => { ok: boolean; msg: string; bookingCode?: string };

  bookWalkInSeat: (data: {
    tripId: string;
    seatNo: number;
    passengerName: string;
    passengerPhone: string;
    boardingPoint: string;
  }) => { ok: boolean; msg: string; bookingCode?: string };

  cancelReservation: (reservationId: string, reason?: string) => { ok: boolean; msg: string };
  settleRefund: (reservationId: string) => { ok: boolean; msg: string };

  submitTripRequest: (data: {
    routeId: string;
    passengerName: string;
    passengerPhone: string;
    travelDate: string;
    preferredWindow: string;
    seatCount: number;
    direction: 'Outbound' | 'Return';
  }) => { ok: boolean; msg: string };

  approveOrRejectDeparture: (
    tripId: string,
    decision: 'Approved' | 'Rejected',
    reason?: string
  ) => { ok: boolean; msg: string };

  advanceTripStatus: (
    tripId: string,
    nextStatus: 'Boarding' | 'Departed' | 'Arrived',
    simulateUnapproved?: boolean
  ) => { ok: boolean; msg: string };

  flagTripManually: (tripId: string, reason: string) => { ok: boolean; msg: string };
  scanOverdueDepartures: () => { flaggedCount: number; flaggedIds: string[] };
  recordCorrection: (tripId: string, note: string) => { ok: boolean; msg: string };
  reportDelayOrCancel: (tripId: string, action: 'Delayed' | 'Cancelled', note: string) => { ok: boolean; msg: string };

  addStation: (data: Omit<Station, 'id' | 'status'>) => { ok: boolean; msg: string };
  toggleStationStatus: (stationId: string) => void;
  addRoute: (data: Omit<Route, 'id'>) => { ok: boolean; msg: string };
  updateRouteFare: (routeId: string, newFare: number) => { ok: boolean; msg: string };
  deleteRoute: (routeId: string) => { ok: boolean; msg: string };
  markNotificationsRead: () => void;
}

export const SafarContext = createContext<SafarContextValue | null>(null);

export const useSafar = () => {
  const ctx = useContext(SafarContext);
  if (!ctx) throw new Error('useSafar must be used within SafarProvider');
  return ctx;
};

