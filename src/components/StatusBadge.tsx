import React from 'react';
import {
  AlertTriangle,
  Bus,
  CheckCircle2,
  Clock,
  Flag,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { PaymentStatus, TripStatus } from '../types/safar';

export const TripStatusBadge: React.FC<{
  status: TripStatus;
  isFlagged?: boolean;
  wasCorrected?: boolean;
}> = ({ status, isFlagged, wasCorrected }) => {
  if (isFlagged) {
    return (
      <span className="pill pill-red">
        <Flag size={11} aria-hidden="true" /> FLAGGED
      </span>
    );
  }
  if (status === 'Approved') {
    return (
      <span className="pill pill-green">
        <ShieldCheck size={11} aria-hidden="true" /> Approved
      </span>
    );
  }
  if (status === 'Boarding') {
    return (
      <span className="pill pill-gold">
        <Clock size={11} aria-hidden="true" /> Boarding
      </span>
    );
  }
  if (status === 'Delayed') {
    return (
      <span className="pill pill-gold">
        <AlertTriangle size={11} aria-hidden="true" /> Delayed
      </span>
    );
  }
  if (status === 'Rejected' || status === 'Cancelled') {
    return (
      <span className="pill pill-red">
        <XCircle size={11} aria-hidden="true" /> {status}
      </span>
    );
  }
  if (status === 'Arrived') {
    return (
      <span className="pill pill-green">
        <CheckCircle2 size={11} aria-hidden="true" /> Arrived
      </span>
    );
  }
  return (
    <span className="pill pill-blue">
      <Bus size={11} aria-hidden="true" /> {status}
      {wasCorrected ? ' · Corrected' : ''}
    </span>
  );
};

export const PaymentStatusBadge: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  if (status === 'Paid') {
    return (
      <span className="pill pill-green">
        <CheckCircle2 size={11} aria-hidden="true" /> Paid
      </span>
    );
  }
  if (status === 'Pending' || status === 'Refund Pending') {
    return (
      <span className="pill pill-gold">
        <Clock size={11} aria-hidden="true" /> {status}
      </span>
    );
  }
  if (status === 'Failed') {
    return (
      <span className="pill pill-red">
        <XCircle size={11} aria-hidden="true" /> Failed
      </span>
    );
  }
  return (
    <span className="pill pill-gray">
      <CheckCircle2 size={11} aria-hidden="true" /> Refunded
    </span>
  );
};

