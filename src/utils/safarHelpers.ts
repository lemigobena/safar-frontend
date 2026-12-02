import type { Reservation } from '../types/safar';

export const getTodayIsoDate = (): string => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const isSeatActiveLock = (r: Reservation, nowMs = Date.now()): boolean => {
  if (r.status === 'Confirmed') return true;
  if (r.status === 'Held') {
    if (!r.lockedUntil) return true;
    return new Date(r.lockedUntil).getTime() > nowMs;
  }
  return false;
};

