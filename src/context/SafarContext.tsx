import React, { useEffect, useState } from 'react';
import {
  SafarContext,
  type PersistedState,
  type SafarContextValue,
} from './useSafar';
import { isSeatActiveLock } from '../utils/safarHelpers';
import {
  SEED_ACCOUNTS,
  SEED_AUDIT_LOGS,
  SEED_DRIVERS,
  SEED_NOTIFICATIONS,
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
  Station,
  Trip,
  TripRequest,
  UserAccount,
  UserRole,
  Vehicle,
} from '../types/safar';

const STORAGE_KEY = 'safar_erp_state_v2';

const nowStr = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const todayStr = () => nowStr().slice(0, 10);

const normalizePhone = (raw: string) => {
  const cleaned = raw.replace(/[\s()-]/g, '');
  if (cleaned.startsWith('09') && cleaned.length === 10) return `+251${cleaned.slice(1)}`;
  if (cleaned.startsWith('251') && !cleaned.startsWith('+')) return `+${cleaned}`;
  return cleaned;
};

const initialPersistedState = (): PersistedState => ({
  stations: SEED_STATIONS,
  routes: SEED_ROUTES,
  accounts: SEED_ACCOUNTS,
  drivers: SEED_DRIVERS,
  vehicles: SEED_VEHICLES,
  trips: SEED_TRIPS,
  reservations: SEED_RESERVATIONS,
  tripRequests: SEED_TRIP_REQUESTS,
  auditLogs: SEED_AUDIT_LOGS,
  notifications: SEED_NOTIFICATIONS,
  lastBackupAt: '2026-12-03 06:00',
});

const loadState = (): PersistedState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialPersistedState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = initialPersistedState();
    return {
      stations: parsed.stations ?? defaults.stations,
      routes: parsed.routes ?? defaults.routes,
      accounts: parsed.accounts ?? defaults.accounts,
      drivers: parsed.drivers ?? defaults.drivers,
      vehicles: parsed.vehicles ?? defaults.vehicles,
      trips: parsed.trips ?? defaults.trips,
      reservations: parsed.reservations ?? defaults.reservations,
      tripRequests: parsed.tripRequests ?? defaults.tripRequests,
      auditLogs: parsed.auditLogs ?? defaults.auditLogs,
      notifications: parsed.notifications ?? defaults.notifications,
      lastBackupAt: parsed.lastBackupAt ?? defaults.lastBackupAt,
    };
  } catch {
    return initialPersistedState();
  }
};

// Active seat lock check lives in ../utils/safarHelpers

export const SafarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [language, setLanguage] = useState<Language>('EN');
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }, [state]);

  // Periodically clear expired temporary seat holds (FR-06 10-minute window)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      setState((prev) => {
        const hasExpired = prev.reservations.some(
          (r) => r.status === 'Held' && r.lockedUntil && new Date(r.lockedUntil).getTime() <= now
        );
        if (!hasExpired) return prev;
        return {
          ...prev,
          reservations: prev.reservations.map((r) =>
            r.status === 'Held' && r.lockedUntil && new Date(r.lockedUntil).getTime() <= now
              ? { ...r, status: 'Cancelled', paymentStatus: 'Failed', refundReason: '10-minute seat lock expired' }
              : r
          ),
        };
      });
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const role: UserRole = currentUser?.role ?? 'STATION_ADMIN';
  const currentUserName = currentUser?.name ?? 'Bekalu Addisu';

  const makeAuditEntry = (
    prevLogs: AuditLog[],
    entry: Omit<AuditLog, 'id' | 'timestamp'>
  ): AuditLog[] => [
    { ...entry, id: `LOG-${String(prevLogs.length + 1).padStart(3, '0')}`, timestamp: nowStr() },
    ...prevLogs,
  ];

  const makeNotifEntry = (
    prevNotifs: NotificationItem[],
    n: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>
  ): NotificationItem[] => [
    { ...n, id: `NOT-${Date.now()}-${prevNotifs.length}`, timestamp: nowStr(), read: false },
    ...prevNotifs,
  ];

  const authenticate: SafarContextValue['authenticate'] = (identifier, password) => {
    const q = identifier.trim().toLowerCase();
    const qPhone = normalizePhone(identifier.trim());
    const found = state.accounts.find(
      (acc) => acc.email.toLowerCase() === q || normalizePhone(acc.phone) === qPhone
    );
    if (!found) {
      return { ok: false, msg: 'No account matches that email or phone number.' };
    }
    if (found.status !== 'Active') {
      return { ok: false, msg: `Account for ${found.name} is currently inactive. Contact System Administrator.` };
    }
    if (password !== 'Safar@2026') {
      return { ok: false, msg: 'Incorrect password. Demo password is Safar@2026.' };
    }
    setCurrentUser(found);
    setLanguage(found.preferredLang);
    setIsAuthenticated(true);
    return { ok: true, msg: `Signed in as ${found.name}` };
  };

  const loginAsAccount = (accountId: string) => {
    const acc = state.accounts.find((a) => a.id === accountId && a.status === 'Active');
    if (!acc) return;
    setCurrentUser(acc);
    setLanguage(acc.preferredLang);
    setIsAuthenticated(true);
  };

  const loginAsRole = (r: UserRole) => {
    const acc =
      state.accounts.find((a) => a.role === r && a.status === 'Active') ??
      state.accounts.find((a) => a.role === r) ??
      SEED_ACCOUNTS[0];
    setCurrentUser(acc);
    setLanguage(acc.preferredLang);
    setIsAuthenticated(true);
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  const resetDemoData = () => {
    const fresh = initialPersistedState();
    setState(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const triggerBackup = () => {
    const ts = nowStr();
    setState((prev) => ({
      ...prev,
      lastBackupAt: ts,
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'System',
        entityId: 'DB-POSTGRES',
        action: 'Manual PostgreSQL Snapshot Completed',
        oldValue: prev.lastBackupAt,
        newValue: ts,
        actorName: currentUserName,
        actorRole: role,
        channel: 'System',
      }),
    }));
  };

  const registerAccount: SafarContextValue['registerAccount'] = (data) => {
    const normPhone = normalizePhone(data.phone);
    if (state.accounts.some((a) => a.email.toLowerCase() === data.email.trim().toLowerCase())) {
      return { ok: false, msg: 'An account with this email already exists.' };
    }
    if (state.accounts.some((a) => normalizePhone(a.phone) === normPhone)) {
      return { ok: false, msg: 'An account with this phone number already exists.' };
    }
    const id = `USR-${String(state.accounts.length + 1).padStart(2, '0')}`;
    const newAcc: UserAccount = {
      id,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      phone: normPhone,
      role: data.role,
      stationId: data.stationId,
      status: 'Active',
      registeredBy: `${currentUserName} (${currentUser?.id ?? 'SYS'})`,
      createdAt: nowStr(),
      preferredLang: 'EN',
    };
    setState((prev) => ({
      ...prev,
      accounts: [newAcc, ...prev.accounts],
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Account',
        entityId: id,
        action: 'Staff Account Registered',
        oldValue: '—',
        newValue: `${newAcc.name} (${newAcc.role} · ${newAcc.stationId})`,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
    }));
    return { ok: true, msg: `${newAcc.name} registered as ${newAcc.role.replace('_', ' ')}.` };
  };

  const toggleAccountStatus: SafarContextValue['toggleAccountStatus'] = (id) => {
    const target = state.accounts.find((a) => a.id === id);
    if (!target) return { ok: false, msg: 'Account not found.' };
    if (currentUser?.id === id) {
      return { ok: false, msg: 'You cannot deactivate your own active session account.' };
    }
    const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) => (a.id === id ? { ...a, status: nextStatus } : a)),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Account',
        entityId: id,
        action: 'Account Status Updated',
        oldValue: target.status,
        newValue: nextStatus,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
    }));
    return { ok: true, msg: `${target.name} marked ${nextStatus}.` };
  };

  const registerDriverAndVehicle: SafarContextValue['registerDriverAndVehicle'] = (data) => {
    const nid = data.nationalId.trim();
    const plate = data.plateNo.trim().toUpperCase();
    const lic = data.licenseNo.trim();
    const phone = normalizePhone(data.phone);

    if (!nid) return { ok: false, msg: 'Driver National ID (FAN/NID) is mandatory.' };
    if (state.drivers.some((d) => d.nationalId.toLowerCase() === nid.toLowerCase())) {
      return { ok: false, msg: `Duplicate rejected: National ID ${nid} is already registered.` };
    }
    if (state.drivers.some((d) => d.licenseNo.toLowerCase() === lic.toLowerCase())) {
      return { ok: false, msg: `Duplicate rejected: Driving license ${lic} is already registered.` };
    }
    if (state.vehicles.some((v) => v.plateNo.toLowerCase() === plate.toLowerCase())) {
      return { ok: false, msg: `Duplicate rejected: Vehicle plate ${plate} is already registered.` };
    }
    if (data.licenseExpiry < todayStr()) {
      return { ok: false, msg: `Registration blocked: Driving license ${lic} expired on ${data.licenseExpiry}.` };
    }
    if (data.permitExpiry < todayStr()) {
      return { ok: false, msg: `Registration blocked: Vehicle operating permit expired on ${data.permitExpiry}.` };
    }

    const driverId = `DRV-${String(state.drivers.length + 1).padStart(2, '0')}`;
    const vehicleId = `VEH-${String(state.vehicles.length + 1).padStart(2, '0')}`;
    const newDriver: Driver = {
      id: driverId,
      nationalId: nid,
      name: data.name.trim(),
      phone,
      licenseNo: lic,
      licenseExpiry: data.licenseExpiry,
      association: data.association.trim() || 'Independent',
      registeredByOperatorId: currentUser?.id ?? 'USR-01',
      registeredAt: todayStr(),
      status: 'Active',
    };
    const newVehicle: Vehicle = {
      id: vehicleId,
      driverId,
      plateNo: plate,
      vehicleType: data.vehicleType,
      seatCapacity: data.seatCapacity,
      permitNo: data.permitNo.trim(),
      permitExpiry: data.permitExpiry,
    };

    setState((prev) => ({
      ...prev,
      drivers: [newDriver, ...prev.drivers],
      vehicles: [newVehicle, ...prev.vehicles],
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Driver',
        entityId: driverId,
        action: 'Driver & Vehicle Registered (with NID)',
        oldValue: '—',
        newValue: `${newDriver.name} | NID: ${nid} | Plate: ${plate}`,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
    }));
    return {
      ok: true,
      msg: `Driver ${newDriver.name} (NID: ${nid}) and vehicle ${plate} (${data.seatCapacity} seats) registered.`,
    };
  };

  const toggleDriverStatus = (driverId: string) => {
    const drv = state.drivers.find((d) => d.id === driverId);
    if (!drv) return;
    const nextStatus = drv.status === 'Active' ? 'Suspended' : 'Active';
    setState((prev) => ({
      ...prev,
      drivers: prev.drivers.map((d) => (d.id === driverId ? { ...d, status: nextStatus } : d)),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Driver',
        entityId: driverId,
        action: 'Driver Status Changed',
        oldValue: drv.status,
        newValue: nextStatus,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
    }));
  };

  const announceTrip: SafarContextValue['announceTrip'] = (data) => {
    const driver = state.drivers.find((d) => d.id === data.driverId);
    const vehicle = state.vehicles.find((v) => v.id === data.vehicleId);
    const route = state.routes.find((r) => r.id === data.routeId);
    if (!driver || !vehicle || !route) return { ok: false, msg: 'Driver, vehicle, or route not found.' };
    if (driver.status !== 'Active') {
      return { ok: false, msg: `Cannot announce trip: Driver ${driver.name} is currently suspended.` };
    }
    if (driver.licenseExpiry < todayStr()) {
      return {
        ok: false,
        msg: `Cannot announce trip: Driving license ${driver.licenseNo} expired on ${driver.licenseExpiry}.`,
      };
    }
    if (vehicle.permitExpiry < todayStr()) {
      return {
        ok: false,
        msg: `Cannot announce trip: Operating permit ${vehicle.permitNo} expired on ${vehicle.permitExpiry}.`,
      };
    }

    const id = `TRP-${112 + state.trips.length}`;
    const newTrip: Trip = {
      id,
      routeId: data.routeId,
      stationId: data.stationId,
      driverId: data.driverId,
      vehicleId: data.vehicleId,
      travelDate: data.travelDate,
      plannedDeparture: data.plannedDeparture,
      status: 'Announced',
      isFlagged: false,
    };

    setState((prev) => ({
      ...prev,
      trips: [newTrip, ...prev.trips],
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Trip',
        entityId: id,
        action: 'Intended Trip Announced',
        oldValue: '—',
        newValue: `${route.originName} -> ${route.destName} @ ${data.travelDate} ${data.plannedDeparture} (${vehicle.plateNo})`,
        actorName: driver.name,
        actorRole: 'DRIVER',
        channel: role === 'DRIVER' ? 'Mobile' : 'Web',
      }),
    }));
    return { ok: true, msg: `Trip ${id} published across Web, Mobile, and *842# USSD at official fare ${route.officialFare} ETB.` };
  };

  const lockSeatsForCheckout: SafarContextValue['lockSeatsForCheckout'] = (data) => {
    if (data.seatNos.length === 0) return { ok: false, msg: 'Select at least one seat.' };
    const trip = state.trips.find((t) => t.id === data.tripId);
    if (!trip) return { ok: false, msg: 'Trip not found.' };
    if (['Cancelled', 'Departed', 'Arrived', 'Rejected'].includes(trip.status)) {
      return { ok: false, msg: `Cannot reserve seats on a ${trip.status} trip.` };
    }
    const vehicle = state.vehicles.find((v) => v.id === trip.vehicleId);
    const route = state.routes.find((r) => r.id === trip.routeId);
    const now = Date.now();
    const conflict = data.seatNos.find((sn) =>
      state.reservations.some((r) => r.tripId === data.tripId && r.seatNo === sn && isSeatActiveLock(r, now))
    );
    if (conflict !== undefined) {
      return {
        ok: false,
        msg: `Seat ${conflict} was just locked or booked on another channel. Refreshing seat map.`,
      };
    }
    if (vehicle && data.seatNos.some((sn) => sn < 1 || sn > vehicle.seatCapacity)) {
      return { ok: false, msg: 'Selected seat number exceeds vehicle capacity.' };
    }

    const lockedUntil = new Date(now + 10 * 60 * 1000).toISOString();
    const fare = route?.officialFare ?? 180;
    const createdAt = nowStr();
    const baseIdx = 510 + state.reservations.length;

    const newHolds: Reservation[] = data.seatNos.map((sn, i) => ({
      id: `RES-${baseIdx + i}`,
      tripId: data.tripId,
      passengerName: data.passengerName.trim(),
      passengerPhone: normalizePhone(data.passengerPhone),
      seatNo: sn,
      boardingPoint: data.boardingPoint,
      channel: data.channel,
      bookingCode: `HOLD-${Math.floor(1000 + Math.random() * 9000)}`,
      paymentMethod: 'Telebirr',
      paymentStatus: 'Pending',
      amount: fare,
      createdAt,
      lockedUntil,
      status: 'Held',
    }));

    setState((prev) => ({
      ...prev,
      reservations: [...newHolds, ...prev.reservations],
    }));

    return {
      ok: true,
      msg: `Locked ${data.seatNos.length} seat(s) for 10 minutes while awaiting Mobile Money payment.`,
      reservationIds: newHolds.map((h) => h.id),
      lockedUntil,
    };
  };

  const completeMobilePayment: SafarContextValue['completeMobilePayment'] = (reservationIds, method) => {
    const targets = state.reservations.filter((r) => reservationIds.includes(r.id) && r.status === 'Held');
    if (targets.length === 0) {
      return { ok: false, msg: 'Seat hold expired or already completed. Please select seats again.' };
    }
    const tripId = targets[0].tripId;
    const prefix = method === 'Telebirr' ? 'TB' : method === 'CBE Birr' ? 'CB' : 'MP';
    const codes: Record<string, string> = {};
    const refs: Record<string, string> = {};
    targets.forEach((t) => {
      codes[t.id] = `SFR-${Math.floor(1000 + Math.random() * 9000)}`;
      refs[t.id] = `${prefix}-${Math.floor(100000 + Math.random() * 899999)}`;
    });
    const totalAmount = targets.reduce((s, t) => s + t.amount, 0);
    const seatList = targets.map((t) => t.seatNo).join(', ');
    const codeList = Object.values(codes);

    setState((prev) => {
      const nextTrips = prev.trips.map((tr) =>
        tr.id === tripId && tr.status === 'Announced'
          ? { ...tr, status: 'Boarding' as const, boardingStartedAt: tr.boardingStartedAt ?? nowStr() }
          : tr
      );
      return {
        ...prev,
        trips: nextTrips,
        reservations: prev.reservations.map((r) =>
          codes[r.id]
            ? {
                ...r,
                status: 'Confirmed',
                paymentMethod: method,
                paymentStatus: 'Paid',
                bookingCode: codes[r.id],
                providerRef: refs[r.id],
                lockedUntil: undefined,
              }
            : r
        ),
        auditLogs: makeAuditEntry(prev.auditLogs, {
          entityType: 'Reservation',
          entityId: targets.map((t) => t.id).join(','),
          action: `Seat(s) ${seatList} Confirmed & Paid (${method})`,
          oldValue: 'Seat Held',
          newValue: `${targets[0].passengerName} · Codes: ${codeList.join(', ')} · ${totalAmount} ETB`,
          actorName: targets[0].passengerName,
          actorRole: 'PASSENGER',
          channel: targets[0].channel,
        }),
        notifications: makeNotifEntry(prev.notifications, {
          recipientRole: 'PASSENGER',
          title: `Booking Confirmed (${codeList.join(', ')})`,
          message: `Seat(s) ${seatList} on ${tripId} confirmed. Paid ${totalAmount} ETB via ${method}.`,
          channel: targets[0].channel === 'USSD' ? 'SMS' : 'App',
          language,
        }),
      };
    });

    return {
      ok: true,
      msg: `Payment succeeded via ${method}. Booking code(s): ${codeList.join(', ')}`,
      bookingCodes: codeList,
    };
  };

  const releaseSeatHold: SafarContextValue['releaseSeatHold'] = (reservationIds, reason) => {
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        reservationIds.includes(r.id) && r.status === 'Held'
          ? {
              ...r,
              status: 'Cancelled',
              paymentStatus: 'Failed',
              refundReason: reason ?? 'Payment cancelled / timed out',
              lockedUntil: undefined,
            }
          : r
      ),
    }));
  };

  const reserveSeatSelfService: SafarContextValue['reserveSeatSelfService'] = (data) => {
    const lockRes = lockSeatsForCheckout({
      tripId: data.tripId,
      seatNos: [data.seatNo],
      passengerName: data.passengerName,
      passengerPhone: data.passengerPhone,
      boardingPoint: data.boardingPoint,
      channel: data.channel,
    });
    if (!lockRes.ok || !lockRes.reservationIds) return { ok: false, msg: lockRes.msg };
    // Perform atomic confirmation directly inside state update to avoid async closure issues
    const trip = state.trips.find((t) => t.id === data.tripId);
    const route = trip ? state.routes.find((r) => r.id === trip.routeId) : undefined;
    const method = data.method ?? 'Telebirr';
    const prefix = method === 'Telebirr' ? 'TB' : method === 'CBE Birr' ? 'CB' : 'MP';
    const code = `SFR-${Math.floor(1000 + Math.random() * 9000)}`;
    const ref = `${prefix}-${Math.floor(100000 + Math.random() * 899999)}`;
    const fare = route?.officialFare ?? 180;
    const resId = lockRes.reservationIds[0];

    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((tr) =>
        tr.id === data.tripId && tr.status === 'Announced'
          ? { ...tr, status: 'Boarding', boardingStartedAt: tr.boardingStartedAt ?? nowStr() }
          : tr
      ),
      reservations: prev.reservations.map((r) =>
        r.id === resId
          ? {
              ...r,
              status: 'Confirmed',
              paymentMethod: method,
              paymentStatus: 'Paid',
              bookingCode: code,
              providerRef: ref,
              lockedUntil: undefined,
            }
          : r
      ),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Reservation',
        entityId: resId,
        action: `Seat ${data.seatNo} Reserved & Paid (${method})`,
        oldValue: 'Seat Free',
        newValue: `${data.passengerName} (${code}) via ${data.channel}`,
        actorName: data.passengerName,
        actorRole: 'PASSENGER',
        channel: data.channel,
      }),
      notifications: makeNotifEntry(prev.notifications, {
        recipientRole: 'PASSENGER',
        title: `Booking Confirmed (${code})`,
        message: `Seat ${data.seatNo} on ${data.tripId} confirmed. Paid ${fare} ETB via ${method}.`,
        channel: data.channel === 'USSD' ? 'SMS' : 'App',
        language,
      }),
    }));

    return { ok: true, msg: `Seat ${data.seatNo} reserved & paid (${fare} ETB). Code: ${code}`, bookingCode: code };
  };

  const bookWalkInSeat: SafarContextValue['bookWalkInSeat'] = (data) => {
    const trip = state.trips.find((t) => t.id === data.tripId);
    if (!trip) return { ok: false, msg: 'Trip not found.' };
    if (['Cancelled', 'Departed', 'Arrived', 'Rejected'].includes(trip.status)) {
      return { ok: false, msg: `Walk-in booking blocked: Trip ${trip.id} is ${trip.status}.` };
    }
    const route = state.routes.find((r) => r.id === trip.routeId);
    const vehicle = state.vehicles.find((v) => v.id === trip.vehicleId);
    if (vehicle && (data.seatNo < 1 || data.seatNo > vehicle.seatCapacity)) {
      return { ok: false, msg: 'Invalid seat number for this vehicle.' };
    }
    const now = Date.now();
    if (state.reservations.some((r) => r.tripId === data.tripId && r.seatNo === data.seatNo && isSeatActiveLock(r, now))) {
      return { ok: false, msg: `Seat ${data.seatNo} is already occupied or temporarily held.` };
    }

    const code = `SFR-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRes: Reservation = {
      id: `RES-${510 + state.reservations.length}`,
      tripId: data.tripId,
      passengerName: data.passengerName.trim(),
      passengerPhone: normalizePhone(data.passengerPhone),
      seatNo: data.seatNo,
      boardingPoint: data.boardingPoint,
      channel: 'Walk-in',
      bookingCode: code,
      paymentMethod: 'Operator Cash (Walk-in)',
      paymentStatus: 'Paid',
      providerRef: `CSH-${Math.floor(1000 + Math.random() * 9000)}`,
      amount: route?.officialFare ?? 180,
      createdAt: nowStr(),
      status: 'Confirmed',
    };

    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((tr) =>
        tr.id === data.tripId && tr.status === 'Announced'
          ? { ...tr, status: 'Boarding', boardingStartedAt: tr.boardingStartedAt ?? nowStr() }
          : tr
      ),
      reservations: [newRes, ...prev.reservations],
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Reservation',
        entityId: newRes.id,
        action: `Walk-in Seat ${data.seatNo} Booked & Paid (Cash)`,
        oldValue: 'Seat Free',
        newValue: `${newRes.passengerName} (${code}) by ${currentUserName}`,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Walk-in',
      }),
    }));
    return { ok: true, msg: `Walk-in seat ${data.seatNo} booked (${newRes.amount} ETB). Code: ${code}`, bookingCode: code };
  };

  const cancelReservation: SafarContextValue['cancelReservation'] = (reservationId, reason) => {
    const target = state.reservations.find((r) => r.id === reservationId);
    if (!target || target.status === 'Cancelled') {
      return { ok: false, msg: 'Reservation not found or already cancelled.' };
    }
    const trip = state.trips.find((t) => t.id === target.tripId);
    if (trip && (trip.status === 'Departed' || trip.status === 'Arrived')) {
      return { ok: false, msg: `Cancellation blocked: Trip ${trip.id} has already ${trip.status.toLowerCase()}.` };
    }

    const nextPayStatus =
      target.paymentMethod === 'Operator Cash (Walk-in)' || role === 'STATION_OPERATOR'
        ? 'Refunded'
        : 'Refund Pending';

    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              status: 'Cancelled',
              paymentStatus: nextPayStatus,
              refundReason: reason?.trim() || 'Cancelled within permitted window',
            }
          : r
      ),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Payment',
        entityId: reservationId,
        action: `Reservation Cancelled (${nextPayStatus})`,
        oldValue: `${target.status} / ${target.paymentStatus}`,
        newValue: `Cancelled / ${nextPayStatus} (${target.amount} ETB)`,
        actorName: currentUserName,
        actorRole: role,
        channel: role === 'STATION_OPERATOR' ? 'Walk-in' : 'Web',
      }),
      notifications: makeNotifEntry(prev.notifications, {
        recipientRole: 'PASSENGER',
        title: `Booking ${target.bookingCode} Cancelled`,
        message: `Seat ${target.seatNo} on ${target.tripId} cancelled. Payment status: ${nextPayStatus} (${target.amount} ETB).`,
        channel: 'SMS',
        language,
      }),
    }));
    return { ok: true, msg: `Booking ${target.bookingCode} cancelled (${nextPayStatus}).` };
  };

  const settleRefund: SafarContextValue['settleRefund'] = (reservationId) => {
    const target = state.reservations.find((r) => r.id === reservationId);
    if (!target) return { ok: false, msg: 'Payment record not found.' };
    if (target.paymentStatus !== 'Refund Pending') {
      return { ok: false, msg: 'Only Refund Pending records can be settled.' };
    }
    setState((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === reservationId ? { ...r, paymentStatus: 'Refunded' } : r
      ),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Payment',
        entityId: reservationId,
        action: 'Refund Settled to Passenger',
        oldValue: 'Refund Pending',
        newValue: `Refunded ${target.amount} ETB (${target.bookingCode})`,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
      notifications: makeNotifEntry(prev.notifications, {
        recipientRole: 'PASSENGER',
        title: `Refund Completed (${target.bookingCode})`,
        message: `${target.amount} ETB refunded via ${target.paymentMethod}.`,
        channel: 'SMS',
        language,
      }),
    }));
    return { ok: true, msg: `Refund of ${target.amount} ETB marked as Refunded.` };
  };

  const submitTripRequest: SafarContextValue['submitTripRequest'] = (data) => {
    if (data.travelDate < todayStr()) {
      return { ok: false, msg: 'Travel date cannot be in the past.' };
    }
    const route = state.routes.find((r) => r.id === data.routeId);
    const id = `REQ-${String(state.tripRequests.length + 1).padStart(2, '0')}`;
    const newReq: TripRequest = {
      ...data,
      id,
      passengerPhone: normalizePhone(data.passengerPhone),
      status: 'Open',
      createdAt: nowStr(),
    };
    setState((prev) => ({
      ...prev,
      tripRequests: [newReq, ...prev.tripRequests],
      notifications: makeNotifEntry(prev.notifications, {
        recipientRole: 'DRIVER',
        title: `Passenger Demand Signal (${data.direction})`,
        message: `${data.seatCount} seat(s) requested on ${route?.originName} -> ${route?.destName} (${data.travelDate} ${data.preferredWindow}).`,
        channel: 'App',
        language,
      }),
    }));
    return { ok: true, msg: 'Demand signal registered. Registered drivers on this route can now view it.' };
  };

  const approveOrRejectDeparture: SafarContextValue['approveOrRejectDeparture'] = (tripId, decision, reason) => {
    const trip = state.trips.find((t) => t.id === tripId);
    if (!trip) return { ok: false, msg: 'Trip not found.' };
    if (['Departed', 'Arrived', 'Cancelled'].includes(trip.status)) {
      return { ok: false, msg: `Cannot ${decision.toLowerCase()} a trip that is already ${trip.status}.` };
    }

    const driver = state.drivers.find((d) => d.id === trip.driverId);
    const vehicle = state.vehicles.find((v) => v.id === trip.vehicleId);

    if (decision === 'Approved') {
      if (!driver?.nationalId || !vehicle?.plateNo) {
        return { ok: false, msg: 'Approval blocked: Mandatory driver National ID or vehicle plate is missing.' };
      }
      if (driver.status !== 'Active') {
        return { ok: false, msg: `Approval blocked: Driver ${driver.name} is suspended.` };
      }
      if (driver.licenseExpiry < todayStr()) {
        return {
          ok: false,
          msg: `Approval blocked: Driving license ${driver.licenseNo} expired on ${driver.licenseExpiry}.`,
        };
      }
      if (vehicle.permitExpiry < todayStr()) {
        return {
          ok: false,
          msg: `Approval blocked: Operating permit ${vehicle.permitNo} expired on ${vehicle.permitExpiry}.`,
        };
      }

      const code = `APR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const decidedAt = nowStr();
      setState((prev) => ({
        ...prev,
        trips: prev.trips.map((t) =>
          t.id === tripId
            ? {
                ...t,
                status: 'Approved',
                approvalCode: code,
                approvedBy: currentUserName,
                approvedByRole: role,
                approvedAt: decidedAt,
                isFlagged: false,
                rejectionReason: undefined,
              }
            : t
        ),
        auditLogs: makeAuditEntry(prev.auditLogs, {
          entityType: 'Trip',
          entityId: tripId,
          action: 'Departure Approved',
          oldValue: `Status: ${trip.status}`,
          newValue: `Status: Approved (Code: ${code})`,
          actorName: currentUserName,
          actorRole: role,
          channel: 'Web',
        }),
        notifications: makeNotifEntry(prev.notifications, {
          recipientRole: 'DRIVER',
          title: `Departure Approved (${tripId})`,
          message: `Cleared by ${currentUserName}. Approval Code: ${code}.`,
          channel: 'SMS',
          language,
        }),
      }));
      return { ok: true, msg: `Departure ${tripId} approved. Code: ${code}` };
    }

    if (!reason?.trim()) return { ok: false, msg: 'A rejection reason is mandatory.' };
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === tripId ? { ...t, status: 'Rejected', rejectionReason: reason.trim() } : t
      ),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Trip',
        entityId: tripId,
        action: 'Departure Rejected',
        oldValue: `Status: ${trip.status}`,
        newValue: `Status: Rejected (${reason.trim()})`,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
      notifications: makeNotifEntry(prev.notifications, {
        recipientRole: 'DRIVER',
        title: `Departure Rejected (${tripId})`,
        message: `Rejected by ${currentUserName}: ${reason.trim()}`,
        channel: 'SMS',
        language,
      }),
    }));
    return { ok: true, msg: `Departure ${tripId} rejected and logged.` };
  };

  const advanceTripStatus: SafarContextValue['advanceTripStatus'] = (tripId, nextStatus, simulateUnapproved) => {
    const trip = state.trips.find((t) => t.id === tripId);
    if (!trip) return { ok: false, msg: 'Trip not found.' };
    const ts = nowStr();
    const hm = ts.slice(11, 16);

    if (nextStatus === 'Departed' && simulateUnapproved && trip.status !== 'Approved') {
      const reason = `Vehicle departed station without digital approval (was ${trip.status}).`;
      setState((prev) => ({
        ...prev,
        trips: prev.trips.map((t) =>
          t.id === tripId
            ? {
                ...t,
                status: 'Departed',
                actualDeparture: hm,
                isFlagged: true,
                flagReason: reason,
                flaggedBy: 'Safar Threshold Monitor',
                flaggedAt: ts,
              }
            : t
        ),
        auditLogs: makeAuditEntry(prev.auditLogs, {
          entityType: 'Trip',
          entityId: tripId,
          action: 'Unapproved Departure Flagged',
          oldValue: `Status: ${trip.status}`,
          newValue: `FLAGGED: ${reason}`,
          actorName: 'Safar Threshold Monitor',
          actorRole: 'SYSTEM_ADMIN',
          channel: 'System',
        }),
        notifications: makeNotifEntry(prev.notifications, {
          recipientRole: 'STATION_ADMIN',
          title: `Unapproved Departure Flagged (${tripId})`,
          message: reason,
          channel: 'Web',
          language,
        }),
      }));
      return { ok: true, msg: `${tripId} departed without clearance and was automatically FLAGGED for Station Admin review.` };
    }

    if (nextStatus === 'Departed' && trip.status !== 'Approved') {
      return { ok: false, msg: 'Departure blocked: Trip must be Approved first (or use "Simulate Unapproved Exit" to test FR-12).' };
    }

    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              status: nextStatus,
              boardingStartedAt: nextStatus === 'Boarding' ? t.boardingStartedAt ?? ts : t.boardingStartedAt,
              actualDeparture: nextStatus === 'Departed' ? hm : t.actualDeparture,
              arrivedAt: nextStatus === 'Arrived' ? hm : t.arrivedAt,
            }
          : t
      ),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Trip',
        entityId: tripId,
        action: `Trip Status -> ${nextStatus}`,
        oldValue: trip.status,
        newValue: nextStatus,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
    }));
    return { ok: true, msg: `Trip ${tripId} updated to ${nextStatus}.` };
  };

  const flagTripManually: SafarContextValue['flagTripManually'] = (tripId, reason) => {
    const trip = state.trips.find((t) => t.id === tripId);
    if (!trip) return { ok: false, msg: 'Trip not found.' };
    if (!reason.trim()) return { ok: false, msg: 'Flagging reason is mandatory.' };
    const ts = nowStr();
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              isFlagged: true,
              flagReason: reason.trim(),
              flaggedBy: currentUserName,
              flaggedAt: ts,
            }
          : t
      ),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Trip',
        entityId: tripId,
        action: 'Manual Departure Flag Raised',
        oldValue: trip.isFlagged ? 'Flagged' : `Status: ${trip.status}`,
        newValue: `FLAGGED: ${reason.trim()}`,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
      notifications: makeNotifEntry(prev.notifications, {
        recipientRole: 'MINISTRY_OFFICER',
        title: `Departure Flagged (${tripId})`,
        message: `${currentUserName} flagged ${tripId}: ${reason.trim()}`,
        channel: 'Web',
        language,
      }),
    }));
    return { ok: true, msg: `Trip ${tripId} flagged for review and logged.` };
  };

  const scanOverdueDepartures: SafarContextValue['scanOverdueDepartures'] = () => {
    const cutoff = '09:00'; // Morning threshold check against planned times like 08:00
    const ts = nowStr();
    const targets = state.trips.filter(
      (t) =>
        !t.isFlagged &&
        (t.status === 'Boarding' || t.status === 'Announced') &&
        t.plannedDeparture <= cutoff
    );
    if (targets.length === 0) {
      return { flaggedCount: 0, flaggedIds: [] };
    }
    const ids = targets.map((t) => t.id);
    setState((prev) => {
      let nextLogs = prev.auditLogs;
      let nextNotifs = prev.notifications;
      targets.forEach((tr) => {
        nextLogs = makeAuditEntry(nextLogs, {
          entityType: 'Trip',
          entityId: tr.id,
          action: 'Overdue Unapproved Departure Flagged',
          oldValue: `Status: ${tr.status} (Planned ${tr.plannedDeparture})`,
          newValue: `FLAGGED: Planned time ${tr.plannedDeparture} elapsed without Station Operator approval`,
          actorName: currentUserName,
          actorRole: role,
          channel: 'System',
        });
        nextNotifs = makeNotifEntry(nextNotifs, {
          recipientRole: 'STATION_ADMIN',
          title: `Overdue Unapproved Trip (${tr.id})`,
          message: `Planned departure ${tr.plannedDeparture} elapsed without clearance.`,
          channel: 'Web',
          language,
        });
      });
      return {
        ...prev,
        trips: prev.trips.map((t) =>
          ids.includes(t.id)
            ? {
                ...t,
                isFlagged: true,
                flagReason: `Overdue check: planned departure (${t.plannedDeparture}) elapsed without Station Operator approval.`,
                flaggedBy: `${currentUserName} (Threshold Scan)`,
                flaggedAt: ts,
              }
            : t
        ),
        auditLogs: nextLogs,
        notifications: nextNotifs,
      };
    });
    return { flaggedCount: ids.length, flaggedIds: ids };
  };

  const recordCorrection: SafarContextValue['recordCorrection'] = (tripId, note) => {
    if (!note.trim()) return { ok: false, msg: 'Correction explanation is required.' };
    const trip = state.trips.find((t) => t.id === tripId);
    if (!trip) return { ok: false, msg: 'Trip not found.' };
    const ts = nowStr();
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              isFlagged: false,
              correctionNote: note.trim(),
              resolvedBy: currentUserName,
              resolvedAt: ts,
            }
          : t
      ),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Trip',
        entityId: tripId,
        action: 'Post-Departure Correction Recorded',
        oldValue: trip.flagReason ?? 'Flagged / Unresolved',
        newValue: note.trim(),
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
    }));
    return { ok: true, msg: `Post-departure correction recorded for ${tripId}. Original flag preserved in history.` };
  };

  const reportDelayOrCancel: SafarContextValue['reportDelayOrCancel'] = (tripId, action, note) => {
    const trip = state.trips.find((t) => t.id === tripId);
    if (!trip) return { ok: false, msg: 'Trip not found.' };
    if (!note.trim()) return { ok: false, msg: 'Please provide a reason or updated estimate.' };
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === tripId ? { ...t, status: action, delayNote: note.trim() } : t)),
      reservations:
        action === 'Cancelled'
          ? prev.reservations.map((r) =>
              r.tripId === tripId && (r.status === 'Confirmed' || r.status === 'Held')
                ? {
                    ...r,
                    status: 'Cancelled',
                    paymentStatus: r.paymentStatus === 'Paid' ? 'Refund Pending' : r.paymentStatus,
                    refundReason: `Trip cancelled: ${note.trim()}`,
                  }
                : r
            )
          : prev.reservations,
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Trip',
        entityId: tripId,
        action: `Trip ${action}`,
        oldValue: trip.status,
        newValue: `${action}: ${note.trim()}`,
        actorName: currentUserName,
        actorRole: role,
        channel: role === 'DRIVER' ? 'Mobile' : 'Web',
      }),
      notifications: makeNotifEntry(prev.notifications, {
        recipientRole: 'PASSENGER',
        title: `Trip ${tripId} ${action}`,
        message: `${note.trim()}${action === 'Cancelled' ? ' Refund initiated for affected bookings.' : ''}`,
        channel: 'SMS',
        language,
      }),
    }));
    return { ok: true, msg: `Trip ${tripId} marked ${action}; affected passengers notified via SMS/App.` };
  };

  const addStation: SafarContextValue['addStation'] = (data) => {
    const code = data.code.trim().toUpperCase();
    if (state.stations.some((s) => s.code.toUpperCase() === code)) {
      return { ok: false, msg: `Station code ${code} already exists.` };
    }
    const id = `ST-${String(state.stations.length + 1).padStart(2, '0')}`;
    const next: Station = { ...data, id, code, status: 'Active' };
    setState((prev) => ({
      ...prev,
      stations: [...prev.stations, next],
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Station',
        entityId: id,
        action: 'Official Station Added',
        oldValue: '—',
        newValue: `${next.name} (${next.code})`,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
    }));
    return { ok: true, msg: `Station ${next.name} added.` };
  };

  const toggleStationStatus = (stationId: string) => {
    const st = state.stations.find((s) => s.id === stationId);
    if (!st) return;
    const nextStatus = st.status === 'Active' ? 'Inactive' : 'Active';
    setState((prev) => ({
      ...prev,
      stations: prev.stations.map((s) => (s.id === stationId ? { ...s, status: nextStatus } : s)),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Station',
        entityId: stationId,
        action: 'Station Status Toggled',
        oldValue: st.status,
        newValue: nextStatus,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
    }));
  };

  const addRoute: SafarContextValue['addRoute'] = (data) => {
    if (data.originStationId === data.destStationId) {
      return { ok: false, msg: 'Origin and destination stations must be different.' };
    }
    if (data.officialFare <= 0) {
      return { ok: false, msg: 'Official fare must be greater than 0 ETB.' };
    }
    const id = `RT-${String(state.routes.length + 1).padStart(2, '0')}`;
    setState((prev) => ({
      ...prev,
      routes: [...prev.routes, { ...data, id }],
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Route',
        entityId: id,
        action: 'Official Route & Fare Added',
        oldValue: '—',
        newValue: `${data.originName} -> ${data.destName} (${data.officialFare} ETB)`,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
    }));
    return { ok: true, msg: `Route ${data.originName} -> ${data.destName} added at ${data.officialFare} ETB.` };
  };

  const updateRouteFare: SafarContextValue['updateRouteFare'] = (routeId, newFare) => {
    const rt = state.routes.find((r) => r.id === routeId);
    if (!rt) return { ok: false, msg: 'Route not found.' };
    if (newFare <= 0) return { ok: false, msg: 'Official fare must be positive.' };
    setState((prev) => ({
      ...prev,
      routes: prev.routes.map((r) => (r.id === routeId ? { ...r, officialFare: newFare } : r)),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Route',
        entityId: routeId,
        action: 'Official MoTL Fare Updated',
        oldValue: `${rt.officialFare} ETB`,
        newValue: `${newFare} ETB`,
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
    }));
    return { ok: true, msg: `Official fare for ${rt.originName} -> ${rt.destName} updated to ${newFare} ETB.` };
  };

  const deleteRoute: SafarContextValue['deleteRoute'] = (routeId) => {
    const hasActiveTrips = state.trips.some(
      (t) => t.routeId === routeId && !['Arrived', 'Cancelled', 'Rejected', 'Departed'].includes(t.status)
    );
    if (hasActiveTrips) {
      return { ok: false, msg: 'Deletion blocked (FR-17): Route has active upcoming trips.' };
    }
    const rt = state.routes.find((r) => r.id === routeId);
    setState((prev) => ({
      ...prev,
      routes: prev.routes.filter((r) => r.id !== routeId),
      auditLogs: makeAuditEntry(prev.auditLogs, {
        entityType: 'Route',
        entityId: routeId,
        action: 'Route Removed',
        oldValue: rt ? `${rt.originName} -> ${rt.destName}` : routeId,
        newValue: 'Removed',
        actorName: currentUserName,
        actorRole: role,
        channel: 'Web',
      }),
    }));
    return { ok: true, msg: 'Route deleted.' };
  };

  const markNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.recipientRole === role || n.recipientRole === 'ALL' ? { ...n, read: true } : n
      ),
    }));
  };

  return (
    <SafarContext.Provider
      value={{
        ...state,
        isAuthenticated,
        currentUser,
        currentUserName,
        role,
        language,
        setLanguage,
        isOffline,
        setIsOffline,
        authenticate,
        loginAsRole,
        loginAsAccount,
        logout,
        resetDemoData,
        triggerBackup,
        registerAccount,
        toggleAccountStatus,
        registerDriverAndVehicle,
        toggleDriverStatus,
        announceTrip,
        lockSeatsForCheckout,
        completeMobilePayment,
        releaseSeatHold,
        reserveSeatSelfService,
        bookWalkInSeat,
        cancelReservation,
        settleRefund,
        submitTripRequest,
        approveOrRejectDeparture,
        advanceTripStatus,
        flagTripManually,
        scanOverdueDepartures,
        recordCorrection,
        reportDelayOrCancel,
        addStation,
        toggleStationStatus,
        addRoute,
        updateRouteFare,
        deleteRoute,
        markNotificationsRead,
      }}
    >
      {children}
    </SafarContext.Provider>
  );
};
