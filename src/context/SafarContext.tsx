import React, { createContext, useContext, useState } from 'react';
import {
  SEED_AUDIT_LOGS,
  SEED_DRIVERS,
  SEED_NOTIFICATIONS,
  SEED_OPERATORS,
  SEED_RESERVATIONS,
  SEED_ROUTES,
  SEED_STATIONS,
  SEED_TRIPS,
  SEED_TRIP_REQUESTS,
  SEED_VEHICLES,
} from '../data/seedData';
import type {
  AuditLog,
  Driver,
  Language,
  NotificationItem,
  Reservation,
  Route,
  SeatLock,
  Station,
  StationOperatorAccount,
  Trip,
  TripRequest,
  UserRole,
  Vehicle,
} from '../types/safar';

interface SafarContextValue {
  isAuthenticated: boolean;
  currentUserName: string;
  loginAsRole: (r: UserRole, name?: string) => void;
  logout: () => void;
  role: UserRole;
  setRole: (r: UserRole) => void;
  language: Language;
  setLanguage: (l: Language) => void;
  isOffline: boolean;
  setIsOffline: (v: boolean) => void;
  lastBackupAt: string;
  triggerBackup: () => void;
  stations: Station[];
  routes: Route[];
  operators: StationOperatorAccount[];
  drivers: Driver[];
  vehicles: Vehicle[];
  trips: Trip[];
  reservations: Reservation[];
  seatLocks: SeatLock[];
  tripRequests: TripRequest[];
  auditLogs: AuditLog[];
  notifications: NotificationItem[];

  // Actions
  registerOperator: (data: Omit<StationOperatorAccount, 'id' | 'createdAt' | 'registeredBy' | 'status'>) => { ok: boolean; msg: string };
  toggleOperatorStatus: (id: string) => void;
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
  announceTrip: (data: { routeId: string; stationId: string; driverId: string; vehicleId: string; plannedDeparture: string }) => { ok: boolean; msg: string };
  acquireSeatLock: (tripId: string, seatNo: number, lockedBy: string) => { ok: boolean; msg: string; expiresAtMs?: number };
  releaseSeatLock: (tripId: string, seatNo: number) => void;
  reserveSeatSelfService: (data: {
    tripId: string;
    seatNo: number;
    passengerName: string;
    passengerPhone: string;
    boardingPoint: string;
    channel: 'Web' | 'Mobile' | 'USSD';
  }) => { ok: boolean; msg: string; bookingCode?: string; reservationId?: string };
  bookWalkInSeat: (data: {
    tripId: string;
    seatNo: number;
    passengerName: string;
    passengerPhone: string;
    boardingPoint: string;
  }) => { ok: boolean; msg: string; bookingCode?: string };
  cancelReservation: (reservationId: string) => { ok: boolean; msg: string };
  submitTripRequest: (data: {
    routeId: string;
    passengerName: string;
    passengerPhone: string;
    preferredWindow: string;
    seatCount: number;
    direction: 'Outbound' | 'Return';
  }) => void;
  approveOrRejectDeparture: (tripId: string, decision: 'Approved' | 'Rejected', reason?: string) => { ok: boolean; msg: string };
  recordCorrection: (tripId: string, note: string) => void;
  reportDelayOrCancel: (tripId: string, action: 'Delayed' | 'Cancelled', note: string) => void;
  addRoute: (data: Omit<Route, 'id'>) => void;
  addStation: (data: Omit<Station, 'id' | 'status'>) => void;
  markNotificationsRead: () => void;
}

const SafarContext = createContext<SafarContextValue | null>(null);

const nowStr = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

const DEFAULT_NAMES: Record<UserRole, string> = {
  STATION_OPERATOR: 'Mekdes Hailu (Operator)',
  STATION_ADMIN: 'Samuel Bekele (Station Admin)',
  PASSENGER: 'Abebe Kebede',
  DRIVER: 'Dawit Tadesse',
  MINISTRY_OFFICER: 'Dr. Selamawit Kebede (MoTL)',
  SYSTEM_ADMIN: 'System Administrator',
};

export const SafarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<UserRole>('STATION_OPERATOR');
  const [currentUserName, setCurrentUserName] = useState(DEFAULT_NAMES.STATION_OPERATOR);
  const [language, setLanguage] = useState<Language>('EN');
  const [isOffline, setIsOffline] = useState(false);
  const [lastBackupAt, setLastBackupAt] = useState('2026-12-02 03:00');
  const [stations, setStations] = useState<Station[]>(SEED_STATIONS);
  const [routes, setRoutes] = useState<Route[]>(SEED_ROUTES);
  const [operators, setOperators] = useState<StationOperatorAccount[]>(SEED_OPERATORS);
  const [drivers, setDrivers] = useState<Driver[]>(SEED_DRIVERS);
  const [vehicles, setVehicles] = useState<Vehicle[]>(SEED_VEHICLES);
  const [trips, setTrips] = useState<Trip[]>(SEED_TRIPS);
  const [reservations, setReservations] = useState<Reservation[]>(SEED_RESERVATIONS);
  const [seatLocks, setSeatLocks] = useState<SeatLock[]>([]);
  const [tripRequests, setTripRequests] = useState<TripRequest[]>(SEED_TRIP_REQUESTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(SEED_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);

  const loginAsRole = (r: UserRole, name?: string) => {
    setRole(r);
    setCurrentUserName(name || DEFAULT_NAMES[r]);
    setIsAuthenticated(true);
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const triggerBackup = () => {
    const ts = nowStr();
    setLastBackupAt(ts);
    appendAudit({
      entityType: 'Operator',
      entityId: 'DB-BACKUP',
      action: 'Manual PostgreSQL Snapshot Completed',
      oldValue: lastBackupAt,
      newValue: ts,
      actorName: currentUserName,
      actorRole: 'SYSTEM_ADMIN',
      channel: 'System',
    });
  };

  const recordCorrection = (tripId: string, note: string) => {
    if (!note.trim()) return;
    setTrips((prev) =>
      prev.map((t) => (t.id === tripId ? { ...t, isFlagged: false, flagReason: `Resolved: ${note}` } : t))
    );
    appendAudit({
      entityType: 'Trip',
      entityId: tripId,
      action: 'Post-Departure Correction Recorded',
      oldValue: 'Flagged / Unresolved',
      newValue: note,
      actorName: currentUserName,
      actorRole: role,
      channel: 'Web',
    });
  };

  const appendAudit = (entry: Omit<AuditLog, 'id' | 'timestamp'>) => {
    setAuditLogs((prev) => [
      { ...entry, id: `LOG-${String(prev.length + 1).padStart(3, '0')}`, timestamp: nowStr() },
      ...prev,
    ]);
  };

  const pushNotification = (n: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
    setNotifications((prev) => [
      { ...n, id: `NOT-${Date.now()}-${prev.length}`, timestamp: nowStr(), read: false },
      ...prev,
    ]);
  };

  const registerOperator: SafarContextValue['registerOperator'] = (data) => {
    if (operators.some((o) => o.email.toLowerCase() === data.email.toLowerCase())) {
      return { ok: false, msg: 'An operator with this email already exists.' };
    }
    const id = `OP-${String(operators.length + 1).padStart(2, '0')}`;
    const newOp: StationOperatorAccount = {
      ...data,
      id,
      status: 'Active',
      registeredBy: 'System Admin',
      createdAt: nowStr(),
    };
    setOperators((prev) => [newOp, ...prev]);
    appendAudit({
      entityType: 'Operator',
      entityId: id,
      action: 'Station Operator Registered',
      oldValue: '—',
      newValue: `${data.name} (${data.role})`,
      actorName: 'System Admin',
      actorRole: 'SYSTEM_ADMIN',
      channel: 'Web',
    });
    return { ok: true, msg: `${data.name} registered as ${data.role}.` };
  };

  const toggleOperatorStatus = (id: string) => {
    setOperators((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: o.status === 'Active' ? 'Inactive' : 'Active' } : o))
    );
  };

  const registerDriverAndVehicle: SafarContextValue['registerDriverAndVehicle'] = (data) => {
    if (!data.nationalId.trim()) return { ok: false, msg: 'Driver National ID is mandatory.' };
    if (drivers.some((d) => d.nationalId.toLowerCase() === data.nationalId.trim().toLowerCase())) {
      return { ok: false, msg: `Driver with National ID ${data.nationalId} is already registered.` };
    }
    if (vehicles.some((v) => v.plateNo.toLowerCase() === data.plateNo.trim().toLowerCase())) {
      return { ok: false, msg: `Vehicle plate ${data.plateNo} is already registered.` };
    }
    const driverId = `DRV-${String(drivers.length + 1).padStart(2, '0')}`;
    const vehicleId = `VEH-${String(vehicles.length + 1).padStart(2, '0')}`;
    const newDriver: Driver = {
      id: driverId,
      nationalId: data.nationalId.trim(),
      name: data.name.trim(),
      phone: data.phone.trim(),
      licenseNo: data.licenseNo.trim(),
      licenseExpiry: data.licenseExpiry,
      association: data.association.trim() || 'Independent',
      registeredByOperatorId: 'OP-01',
      status: 'Active',
    };
    const newVehicle: Vehicle = {
      id: vehicleId,
      driverId,
      plateNo: data.plateNo.trim().toUpperCase(),
      vehicleType: data.vehicleType,
      seatCapacity: data.seatCapacity,
      permitNo: data.permitNo.trim(),
      permitExpiry: data.permitExpiry,
    };
    setDrivers((prev) => [newDriver, ...prev]);
    setVehicles((prev) => [newVehicle, ...prev]);
    appendAudit({
      entityType: 'Driver',
      entityId: driverId,
      action: 'Driver & Vehicle Registered (with NID)',
      oldValue: '—',
      newValue: `${newDriver.name} | NID: ${newDriver.nationalId} | Plate: ${newVehicle.plateNo}`,
      actorName: 'Mekdes Hailu (Station Operator)',
      actorRole: 'STATION_OPERATOR',
      channel: 'Web',
    });
    return { ok: true, msg: `Driver ${newDriver.name} (NID: ${newDriver.nationalId}) and vehicle ${newVehicle.plateNo} registered.` };
  };

  const announceTrip: SafarContextValue['announceTrip'] = (data) => {
    const driver = drivers.find((d) => d.id === data.driverId);
    const vehicle = vehicles.find((v) => v.id === data.vehicleId);
    if (!driver || !vehicle) return { ok: false, msg: 'Driver or vehicle not found.' };
    if (new Date(driver.licenseExpiry) < new Date()) {
      return { ok: false, msg: `Cannot announce trip: Driving license ${driver.licenseNo} is expired (${driver.licenseExpiry}).` };
    }
    const id = `TRP-${110 + trips.length}`;
    const newTrip: Trip = {
      id,
      routeId: data.routeId,
      stationId: data.stationId,
      driverId: data.driverId,
      vehicleId: data.vehicleId,
      plannedDeparture: data.plannedDeparture,
      status: 'Announced',
      isFlagged: false,
    };
    setTrips((prev) => [newTrip, ...prev]);
    appendAudit({
      entityType: 'Trip',
      entityId: id,
      action: 'Intended Trip Announced',
      oldValue: '—',
      newValue: `Trip ${id} at ${data.plannedDeparture} (${vehicle.plateNo})`,
      actorName: driver.name,
      actorRole: 'DRIVER',
      channel: 'Mobile',
    });
    return { ok: true, msg: `Trip ${id} published across Web, Mobile, and SMS/USSD.` };
  };

  const acquireSeatLock: SafarContextValue['acquireSeatLock'] = (tripId, seatNo, lockedBy) => {
    const nowMs = Date.now();
    const active = seatLocks.filter((l) => l.expiresAtMs > nowMs && !(l.tripId === tripId && l.seatNo === seatNo && l.lockedBy === lockedBy));
    const taken = reservations.some((r) => r.tripId === tripId && r.seatNo === seatNo && r.status === 'Confirmed');
    const heldByOther = active.some((l) => l.tripId === tripId && l.seatNo === seatNo);
    if (taken || heldByOther) {
      setSeatLocks(active);
      return { ok: false, msg: `Seat ${seatNo} is no longer available.` };
    }
    const expiresAtMs = nowMs + 10 * 60 * 1000;
    setSeatLocks([...active, { id: `LCK-${nowMs}-${seatNo}`, tripId, seatNo, lockedBy, expiresAtMs }]);
    return { ok: true, msg: `Seat ${seatNo} held for 10 minutes.`, expiresAtMs };
  };

  const releaseSeatLock: SafarContextValue['releaseSeatLock'] = (tripId, seatNo) => {
    const nowMs = Date.now();
    setSeatLocks((prev) => prev.filter((l) => !(l.tripId === tripId && l.seatNo === seatNo) && l.expiresAtMs > nowMs));
  };

  const reserveSeatSelfService: SafarContextValue['reserveSeatSelfService'] = (data) => {
    const trip = trips.find((t) => t.id === data.tripId);
    if (!trip) return { ok: false, msg: 'Trip not found.' };
    const route = routes.find((r) => r.id === trip.routeId);
    const nowMs = Date.now();
    const taken =
      reservations.some((r) => r.tripId === data.tripId && r.seatNo === data.seatNo && r.status === 'Confirmed') ||
      seatLocks.some(
        (l) => l.tripId === data.tripId && l.seatNo === data.seatNo && l.expiresAtMs > nowMs && l.lockedBy !== data.passengerName
      );
    if (taken) {
      return { ok: false, msg: `Seat ${data.seatNo} is already reserved. Concurrent double-booking prevented.` };
    }
    const code = `SFR-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRes: Reservation = {
      id: `RES-${510 + reservations.length}`,
      tripId: data.tripId,
      passengerName: data.passengerName,
      passengerPhone: data.passengerPhone,
      seatNo: data.seatNo,
      boardingPoint: data.boardingPoint,
      channel: data.channel,
      bookingCode: code,
      paymentMethod: 'Mobile Money',
      paymentStatus: 'Paid',
      amount: route?.officialFare ?? 180,
      createdAt: nowStr(),
      status: 'Confirmed',
    };
    setReservations((prev) => [newRes, ...prev]);
    setSeatLocks((prev) => prev.filter((l) => !(l.tripId === data.tripId && l.seatNo === data.seatNo) && l.expiresAtMs > nowMs));
    if (trip.status === 'Announced') {
      setTrips((prev) => prev.map((t) => (t.id === trip.id ? { ...t, status: 'Boarding' } : t)));
    }
    appendAudit({
      entityType: 'Reservation',
      entityId: newRes.id,
      action: `Seat ${data.seatNo} Reserved & Paid (Mobile Money)`,
      oldValue: 'Seat Free',
      newValue: `${data.passengerName} (${code}) via ${data.channel}`,
      actorName: data.passengerName,
      actorRole: 'PASSENGER',
      channel: data.channel,
    });
    pushNotification({
      recipientRole: 'PASSENGER',
      title: `Booking Confirmed (${code})`,
      message: `Seat ${data.seatNo} on ${trip.id} confirmed. Paid ${newRes.amount} ETB via Mobile Money.`,
      channel: data.channel === 'USSD' ? 'SMS' : 'App',
      language,
    });
    return {
      ok: true,
      msg: `Seat ${data.seatNo} reserved! Code: ${code}`,
      bookingCode: code,
      reservationId: newRes.id,
    };
  };

  const bookWalkInSeat: SafarContextValue['bookWalkInSeat'] = (data) => {
    const trip = trips.find((t) => t.id === data.tripId);
    if (!trip) return { ok: false, msg: 'Trip not found.' };
    const route = routes.find((r) => r.id === trip.routeId);
    const taken = reservations.some(
      (r) => r.tripId === data.tripId && r.seatNo === data.seatNo && r.status === 'Confirmed'
    );
    if (taken) return { ok: false, msg: `Seat ${data.seatNo} is already taken.` };
    const code = `SFR-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRes: Reservation = {
      id: `RES-${510 + reservations.length}`,
      tripId: data.tripId,
      passengerName: data.passengerName,
      passengerPhone: data.passengerPhone,
      seatNo: data.seatNo,
      boardingPoint: data.boardingPoint,
      channel: 'Walk-in',
      bookingCode: code,
      paymentMethod: 'Operator Cash (Walk-in)',
      paymentStatus: 'Paid',
      amount: route?.officialFare ?? 180,
      createdAt: nowStr(),
      status: 'Confirmed',
    };
    setReservations((prev) => [newRes, ...prev]);
    appendAudit({
      entityType: 'Reservation',
      entityId: newRes.id,
      action: `Walk-in Seat ${data.seatNo} Booked & Paid`,
      oldValue: 'Seat Free',
      newValue: `${data.passengerName} (${code}) by Station Operator`,
      actorName: 'Mekdes Hailu (Station Operator)',
      actorRole: 'STATION_OPERATOR',
      channel: 'Walk-in',
    });
    return { ok: true, msg: `Walk-in seat ${data.seatNo} booked. Code: ${code}`, bookingCode: code };
  };

  const cancelReservation: SafarContextValue['cancelReservation'] = (reservationId) => {
    const target = reservations.find((r) => r.id === reservationId);
    if (!target || target.status === 'Cancelled') {
      return { ok: false, msg: 'Reservation not found or already cancelled.' };
    }
    const trip = trips.find((t) => t.id === target.tripId);
    if (role === 'PASSENGER' && trip && (trip.status === 'Departed' || trip.status === 'Arrived')) {
      return { ok: false, msg: `Cancellation blocked: Trip ${trip.id} has already ${trip.status.toLowerCase()}.` };
    }
    const nextPayStatus = target.paymentStatus === 'Paid' ? 'Refunded' : 'Pending';
    setReservations((prev) =>
      prev.map((r) => (r.id === reservationId ? { ...r, status: 'Cancelled', paymentStatus: nextPayStatus } : r))
    );
    appendAudit({
      entityType: 'Payment',
      entityId: reservationId,
      action: target.paymentStatus === 'Paid' ? 'Reservation Cancelled & Refunded' : 'Reservation Cancelled',
      oldValue: `Confirmed / ${target.paymentStatus}`,
      newValue: `Cancelled / ${nextPayStatus} (${target.amount} ETB)`,
      actorName: target.passengerName,
      actorRole: role,
      channel: 'Web',
    });
    return {
      ok: true,
      msg: target.paymentStatus === 'Paid' ? `Cancelled. ${target.amount} ETB refunded.` : 'Reservation cancelled.',
    };
  };

  const submitTripRequest: SafarContextValue['submitTripRequest'] = (data) => {
    const newReq: TripRequest = {
      ...data,
      id: `REQ-${String(tripRequests.length + 1).padStart(2, '0')}`,
      createdAt: nowStr(),
    };
    setTripRequests((prev) => [newReq, ...prev]);
    pushNotification({
      recipientRole: 'DRIVER',
      title: 'Passenger Demand Signal',
      message: `${data.seatCount} seat(s) requested (${data.direction}) for ${data.preferredWindow}.`,
      channel: 'App',
      language,
    });
  };

  const approveOrRejectDeparture: SafarContextValue['approveOrRejectDeparture'] = (tripId, decision, reason) => {
    const trip = trips.find((t) => t.id === tripId);
    if (!trip) return { ok: false, msg: 'Trip not found.' };
    const driver = drivers.find((d) => d.id === trip.driverId);
    const vehicle = vehicles.find((v) => v.id === trip.vehicleId);
    if (decision === 'Approved') {
      if (!driver?.nationalId || !vehicle?.plateNo) {
        return { ok: false, msg: 'Approval blocked: Mandatory driver National ID or vehicle details missing.' };
      }
      if (new Date(driver.licenseExpiry) < new Date()) {
        return { ok: false, msg: `Approval blocked: Driver license ${driver.licenseNo} expired on ${driver.licenseExpiry}.` };
      }
      const code = `APR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      setTrips((prev) =>
        prev.map((t) =>
          t.id === tripId
            ? { ...t, status: 'Approved', approvalCode: code, approvedBy: 'Mekdes Hailu (OP-01)', approvedAt: nowStr(), isFlagged: false }
            : t
        )
      );
      appendAudit({
        entityType: 'Trip',
        entityId: tripId,
        action: 'Departure Approved',
        oldValue: `Status: ${trip.status}`,
        newValue: `Status: Approved (Code: ${code})`,
        actorName: 'Mekdes Hailu (Station Operator)',
        actorRole: 'STATION_OPERATOR',
        channel: 'Web',
      });
      pushNotification({
        recipientRole: 'DRIVER',
        title: `Departure Approved (${tripId})`,
        message: `Your departure is approved. Approval Code: ${code}.`,
        channel: 'SMS',
        language,
      });
      return { ok: true, msg: `Departure ${tripId} approved! Code: ${code}` };
    } else {
      if (!reason?.trim()) return { ok: false, msg: 'Rejection reason is mandatory.' };
      setTrips((prev) =>
        prev.map((t) => (t.id === tripId ? { ...t, status: 'Rejected', rejectionReason: reason } : t))
      );
      appendAudit({
        entityType: 'Trip',
        entityId: tripId,
        action: 'Departure Rejected',
        oldValue: `Status: ${trip.status}`,
        newValue: `Status: Rejected (${reason})`,
        actorName: 'Mekdes Hailu (Station Operator)',
        actorRole: 'STATION_OPERATOR',
        channel: 'Web',
      });
      return { ok: true, msg: `Departure ${tripId} rejected.` };
    }
  };

  const reportDelayOrCancel: SafarContextValue['reportDelayOrCancel'] = (tripId, action, note) => {
    setTrips((prev) =>
      prev.map((t) => (t.id === tripId ? { ...t, status: action, delayNote: note } : t))
    );
    if (action === 'Cancelled') {
      setReservations((prev) =>
        prev.map((r) => (r.tripId === tripId && r.status === 'Confirmed' ? { ...r, status: 'Cancelled', paymentStatus: 'Refunded' } : r))
      );
    }
    appendAudit({
      entityType: 'Trip',
      entityId: tripId,
      action: `Trip ${action}`,
      oldValue: 'Active',
      newValue: `${action}: ${note}`,
      actorName: role === 'DRIVER' ? 'Driver' : 'Station Operator',
      actorRole: role,
      channel: 'Mobile',
    });
    pushNotification({
      recipientRole: 'PASSENGER',
      title: `Trip ${tripId} ${action}`,
      message: `${note}${action === 'Cancelled' ? ' Your fare is marked for refund.' : ''}`,
      channel: 'SMS',
      language,
    });
  };

  const addRoute = (data: Omit<Route, 'id'>) => {
    const id = `RT-${String(routes.length + 1).padStart(2, '0')}`;
    setRoutes((prev) => [...prev, { ...data, id }]);
    appendAudit({
      entityType: 'Route',
      entityId: id,
      action: 'Official Route & Fare Added',
      oldValue: '—',
      newValue: `${data.originName} -> ${data.destName} (${data.officialFare} ETB)`,
      actorName: 'Ministry Officer',
      actorRole: 'MINISTRY_OFFICER',
      channel: 'Web',
    });
  };

  const addStation = (data: Omit<Station, 'id' | 'status'>) => {
    const id = `ST-${String(stations.length + 1).padStart(2, '0')}`;
    setStations((prev) => [...prev, { ...data, id, status: 'Active' }]);
  };

  const markNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <SafarContext.Provider
      value={{
        isAuthenticated,
        currentUserName,
        loginAsRole,
        logout,
        role,
        setRole: (r) => {
          setRole(r);
          setCurrentUserName(DEFAULT_NAMES[r]);
        },
        language,
        setLanguage,
        isOffline,
        setIsOffline,
        lastBackupAt,
        triggerBackup,
        stations,
        routes,
        operators,
        drivers,
        vehicles,
        trips,
        reservations,
        seatLocks,
        tripRequests,
        auditLogs,
        notifications,
        registerOperator,
        toggleOperatorStatus,
        registerDriverAndVehicle,
        announceTrip,
        acquireSeatLock,
        releaseSeatLock,
        reserveSeatSelfService,
        bookWalkInSeat,
        cancelReservation,
        submitTripRequest,
        approveOrRejectDeparture,
        recordCorrection,
        reportDelayOrCancel,
        addRoute,
        addStation,
        markNotificationsRead,
      }}
    >
      {children}
    </SafarContext.Provider>
  );
};

export const useSafar = () => {
  const ctx = useContext(SafarContext);
  if (!ctx) throw new Error('useSafar must be used within SafarProvider');
  return ctx;
};
