import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  MapPin,
  Search,
  Send,
  Ticket,
  XCircle,
} from 'lucide-react';
import { isSeatActiveLock } from '../utils/safarHelpers';
import { useSafar } from '../context/useSafar';
import { TRANSLATIONS } from '../data/i18n';
import type { PaymentMethod } from '../types/safar';
import { ModalDialog } from './ModalDialog';
import { PaymentStatusBadge, TripStatusBadge } from './StatusBadge';

export const PassengerPages: React.FC<{ activeTab: string }> = ({ activeTab }) => {
  const {
    language,
    currentUser,
    routes,
    trips,
    vehicles,
    reservations,
    tripRequests,
    lockSeatsForCheckout,
    completeMobilePayment,
    releaseSeatHold,
    cancelReservation,
    submitTripRequest,
  } = useSafar();
  const t = TRANSLATIONS[language];

  const [filterRoute, setFilterRoute] = useState('ALL');
  const [filterVehicleType, setFilterVehicleType] = useState('ALL');
  const [selectedTripId, setSelectedTripId] = useState<string>('TRP-104');
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [pName, setPName] = useState(currentUser?.name ?? 'Misganaw Habtamu');
  const [pPhone, setPPhone] = useState(currentUser?.phone ?? '+251911778899');
  const [payMethod, setPayMethod] = useState<Exclude<PaymentMethod, 'Operator Cash (Walk-in)'>>('Telebirr');

  // Active 10-minute checkout hold modal state
  const [holdIds, setHoldIds] = useState<string[]>([]);
  const [holdExpiresAt, setHoldExpiresAt] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState<number>(600);
  const [ticketModalId, setTicketModalId] = useState<string | null>(null);
  const [showAllDemoBookings, setShowAllDemoBookings] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [reqForm, setReqForm] = useState({
    routeId: routes[0]?.id ?? 'RT-01',
    passengerName: currentUser?.name ?? 'Misganaw Habtamu',
    passengerPhone: currentUser?.phone ?? '+251911778899',
    travelDate: '2026-12-03',
    preferredWindow: '14:00–16:00',
    seatCount: 1,
    direction: 'Outbound' as 'Outbound' | 'Return',
  });

  // Live countdown timer for 10-minute seat hold
  useEffect(() => {
    if (!holdExpiresAt || holdIds.length === 0) return;
    const update = () => {
      const diff = Math.max(0, Math.floor((new Date(holdExpiresAt).getTime() - Date.now()) / 1000));
      setRemainingSec(diff);
      if (diff === 0) {
        releaseSeatHold(holdIds, '10-minute seat lock timed out');
        setHoldIds([]);
        setHoldExpiresAt(null);
        setFeedback({ ok: false, msg: 'Seat hold timed out after 10 minutes; locked seat(s) released back to inventory.' });
      }
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [holdExpiresAt, holdIds, releaseSeatHold]);

  const getRoute = (id: string) => routes.find((r) => r.id === id);
  const getVehicle = (id: string) => vehicles.find((v) => v.id === id);

  if (activeTab === 'myBookings') {
    const myPhone = currentUser?.phone;
    const filteredBookings = showAllDemoBookings
      ? reservations
      : reservations.filter((r) => !myPhone || r.passengerPhone === myPhone || r.passengerName === currentUser?.name);
    const ticketRes = ticketModalId ? reservations.find((r) => r.id === ticketModalId) : undefined;
    const ticketTrip = ticketRes ? trips.find((tr) => tr.id === ticketRes.tripId) : undefined;
    const ticketRoute = ticketTrip ? getRoute(ticketTrip.routeId) : undefined;

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.myBookings}</h1>
            <p>View booking codes, digital tickets, trip status, and cancellation/refund progress.</p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setShowAllDemoBookings((v) => !v)}
          >
            {showAllDemoBookings ? 'Show Only My Bookings' : `Show All Demo Bookings (${reservations.length})`}
          </button>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

        <div className="card">
          <div className="table-region" tabIndex={0} role="region" aria-label="Passenger bookings">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Code</th>
                  <th scope="col">Trip &amp; Route</th>
                  <th scope="col">Seat</th>
                  <th scope="col">Channel</th>
                  <th scope="col">Payment</th>
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((r) => {
                  const tr = trips.find((tp) => tp.id === r.tripId);
                  const rt = tr ? getRoute(tr.routeId) : undefined;
                  const canCancel = r.status === 'Confirmed' && tr && tr.status !== 'Departed' && tr.status !== 'Arrived';
                  return (
                    <tr key={r.id}>
                      <td>
                        <strong className="mono">{r.bookingCode}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{r.passengerName}</div>
                      </td>
                      <td>
                        <strong>{r.tripId}</strong> · {rt?.originName} → {rt?.destName}
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                          {tr?.travelDate} {tr?.plannedDeparture} · Trip: {tr?.status}
                        </div>
                      </td>
                      <td className="tabular">Seat {r.seatNo}</td>
                      <td><span className="pill pill-gray">{r.channel}</span></td>
                      <td>
                        <div className="tabular">{r.amount} ETB ({r.paymentMethod})</div>
                        <PaymentStatusBadge status={r.paymentStatus} />
                      </td>
                      <td>
                        <span className={`pill ${r.status === 'Confirmed' ? 'pill-green' : r.status === 'Held' ? 'pill-gold' : 'pill-red'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {r.status === 'Confirmed' && (
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setTicketModalId(r.id)}>
                              <Ticket size={12} aria-hidden="true" /> Ticket
                            </button>
                          )}
                          {canCancel && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => setFeedback(cancelReservation(r.id, 'Cancelled by passenger'))}
                            >
                              Cancel &amp; Refund
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <ModalDialog
          open={Boolean(ticketRes)}
          onClose={() => setTicketModalId(null)}
          title={`Digital E-Ticket — ${ticketRes?.bookingCode ?? ''}`}
        >
          {ticketRes && (
            <dl style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, margin: 0 }}>
              <div><dt style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Passenger</dt><dd style={{ margin: 0, fontWeight: 600 }}>{ticketRes.passengerName}</dd></div>
              <div><dt style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Booking Code</dt><dd style={{ margin: 0 }}><code className="mono">{ticketRes.bookingCode}</code></dd></div>
              <div><dt style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Route</dt><dd style={{ margin: 0 }}>{ticketRoute?.originName} → {ticketRoute?.destName}</dd></div>
              <div><dt style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Trip &amp; Seat</dt><dd className="tabular" style={{ margin: 0 }}>{ticketRes.tripId} · Seat #{ticketRes.seatNo}</dd></div>
              <div><dt style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Departure</dt><dd className="tabular" style={{ margin: 0 }}>{ticketTrip?.travelDate} {ticketTrip?.plannedDeparture}</dd></div>
              <div><dt style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Payment Ref</dt><dd style={{ margin: 0 }}>{ticketRes.paymentMethod} · <code className="mono">{ticketRes.providerRef}</code></dd></div>
            </dl>
          )}
        </ModalDialog>
      </div>
    );
  }

  if (activeTab === 'requestTrip') {
    const handleReq = (e: React.FormEvent) => {
      e.preventDefault();
      const res = submitTripRequest(reqForm);
      setFeedback(res);
    };

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.requestTrip}</h1>
            <p>Signal unmet passenger demand so independent drivers can decide whether to offer a departure (FR-09).</p>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

        <div className="grid-split">
          <div className="card">
            <div className="card-title">Submit Trip Request</div>
            <form onSubmit={handleReq}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="req-route">Route</label>
                  <select id="req-route" value={reqForm.routeId} onChange={(e) => setReqForm({ ...reqForm, routeId: e.target.value })}>
                    {routes.map((r) => (
                      <option key={r.id} value={r.id}>{r.originName} → {r.destName} ({r.officialFare} ETB)</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="req-dir">Direction</label>
                  <select id="req-dir" value={reqForm.direction} onChange={(e) => setReqForm({ ...reqForm, direction: e.target.value as 'Outbound' | 'Return' })}>
                    <option value="Outbound">Outbound</option>
                    <option value="Return">Return</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="req-date">Travel Date</label>
                  <input id="req-date" type="date" required value={reqForm.travelDate} onChange={(e) => setReqForm({ ...reqForm, travelDate: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="req-win">Preferred Window</label>
                  <select id="req-win" value={reqForm.preferredWindow} onChange={(e) => setReqForm({ ...reqForm, preferredWindow: e.target.value })}>
                    <option value="08:00–10:00">08:00–10:00</option>
                    <option value="10:00–12:00">10:00–12:00</option>
                    <option value="12:00–14:00">12:00–14:00</option>
                    <option value="14:00–16:00">14:00–16:00</option>
                    <option value="15:00–17:00">15:00–17:00</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="req-seats">Seats Needed</label>
                  <input id="req-seats" type="number" min={1} max={15} required value={reqForm.seatCount} onChange={(e) => setReqForm({ ...reqForm, seatCount: Number(e.target.value) })} />
                </div>
                <div className="field">
                  <label htmlFor="req-name">Your Name *</label>
                  <input id="req-name" required value={reqForm.passengerName} onChange={(e) => setReqForm({ ...reqForm, passengerName: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="req-phone">Phone Number *</label>
                  <input id="req-phone" required placeholder="+2519..." value={reqForm.passengerPhone} onChange={(e) => setReqForm({ ...reqForm, passengerPhone: e.target.value })} />
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <button className="btn btn-primary" type="submit">
                  <Send size={14} aria-hidden="true" /> Submit Demand Signal
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-title">Active Demand Requests ({tripRequests.length})</div>
            <div className="table-region" tabIndex={0} role="region" aria-label="Active passenger demand requests">
              <table className="erp-table">
                <thead>
                  <tr><th scope="col">Route</th><th scope="col">Direction</th><th scope="col">Date &amp; Window</th><th scope="col">Seats</th></tr>
                </thead>
                <tbody>
                  {tripRequests.map((rq) => {
                    const rt = getRoute(rq.routeId);
                    return (
                      <tr key={rq.id}>
                        <td>{rt?.originName} → {rt?.destName}</td>
                        <td><span className={`pill ${rq.direction === 'Return' ? 'pill-green' : 'pill-blue'}`}>{rq.direction}</span></td>
                        <td className="tabular">{rq.travelDate} · {rq.preferredWindow}</td>
                        <td className="tabular"><strong>{rq.seatCount}</strong></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // DEFAULT: SEARCH & RESERVE TRIP
  const visibleTrips = trips.filter((tr) => {
    if (['Cancelled', 'Departed', 'Arrived', 'Rejected'].includes(tr.status)) return false;
    if (filterRoute !== 'ALL' && tr.routeId !== filterRoute) return false;
    if (filterVehicleType !== 'ALL') {
      const vh = getVehicle(tr.vehicleId);
      if (vh?.vehicleType !== filterVehicleType) return false;
    }
    return true;
  });

  const activeTrip = trips.find((tr) => tr.id === selectedTripId) ?? visibleTrips[0];
  const activeRoute = activeTrip ? getRoute(activeTrip.routeId) : undefined;
  const activeVehicle = activeTrip ? getVehicle(activeTrip.vehicleId) : undefined;
  const activeRes = activeTrip ? reservations.filter((r) => r.tripId === activeTrip.id && isSeatActiveLock(r)) : [];
  const takenSeats = new Set(activeRes.filter((r) => r.status === 'Confirmed').map((r) => r.seatNo));
  const heldSeats = new Set(activeRes.filter((r) => r.status === 'Held').map((r) => r.seatNo));

  const toggleSeat = (sn: number) => {
    setSelectedSeats((prev) => (prev.includes(sn) ? prev.filter((s) => s !== sn) : [...prev, sn]));
  };

  const handleLockForPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrip || selectedSeats.length === 0) return;
    const res = lockSeatsForCheckout({
      tripId: activeTrip.id,
      seatNos: selectedSeats,
      passengerName: pName,
      passengerPhone: pPhone,
      boardingPoint: activeRoute?.originName ?? 'Main Terminal',
      channel: 'Web',
    });
    if (!res.ok || !res.reservationIds) {
      setFeedback({ ok: false, msg: res.msg });
      return;
    }
    setHoldIds(res.reservationIds);
    setHoldExpiresAt(res.lockedUntil ?? null);
    setSelectedSeats([]);
  };

  const handleConfirmPayment = () => {
    const res = completeMobilePayment(holdIds, payMethod);
    setFeedback({ ok: res.ok, msg: res.msg });
    setHoldIds([]);
    setHoldExpiresAt(null);
  };

  const handleSimulateFailure = () => {
    releaseSeatHold(holdIds, 'Payment declined / gateway timeout (FR-07)');
    setHoldIds([]);
    setHoldExpiresAt(null);
    setFeedback({ ok: false, msg: 'Mobile Money payment declined/timed out — temporary seat lock released cleanly. Please retry.' });
  };

  const totalDue = selectedSeats.length * (activeRoute?.officialFare ?? 0);
  const heldRecords = reservations.filter((r) => holdIds.includes(r.id));
  const heldDue = heldRecords.reduce((s, r) => s + r.amount, 0);
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{t.nav.searchTrips}</h1>
          <p>Real-time seat availability, official Ministry fares, 10-minute atomic seat hold, and digital Mobile Money checkout.</p>
        </div>
      </div>

      <div className="alert alert-info">
        <Lock size={16} aria-hidden="true" style={{ marginTop: 2, flexShrink: 0 }} />
        <span>{t.common.noStationPayNote}</span>
      </div>
      {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

      <search className="card" style={{ padding: '12px 16px' }}>
        <div className="form-grid" style={{ alignItems: 'end' }}>
          <div className="field">
            <label htmlFor="pax-route-filter"><Search size={12} aria-hidden="true" /> Route</label>
            <select id="pax-route-filter" value={filterRoute} onChange={(e) => setFilterRoute(e.target.value)}>
              <option value="ALL">All Intercity Routes</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>{r.originName} → {r.destName} ({r.officialFare} ETB)</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="pax-veh-filter">Vehicle Type</label>
            <select id="pax-veh-filter" value={filterVehicleType} onChange={(e) => setFilterVehicleType(e.target.value)}>
              <option value="ALL">All Vehicles</option>
              <option value="Bus">Bus</option>
              <option value="Minibus">Minibus</option>
              <option value="Car">Car</option>
            </select>
          </div>
        </div>
      </search>

      <div className="grid-split">
        <div className="card">
          <div className="card-title">Available Trips ({visibleTrips.length})</div>
          <div className="table-region" tabIndex={0} role="region" aria-label="Available intercity trips">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Trip</th>
                  <th scope="col">Route &amp; Stops</th>
                  <th scope="col">Dep.</th>
                  <th scope="col">Free</th>
                  <th scope="col">Fare</th>
                  <th scope="col">Status</th>
                  <th scope="col">Select</th>
                </tr>
              </thead>
              <tbody>
                {visibleTrips.map((tr) => {
                  const rt = getRoute(tr.routeId);
                  const vh = getVehicle(tr.vehicleId);
                  const activeCount = reservations.filter((r) => r.tripId === tr.id && isSeatActiveLock(r)).length;
                  const free = Math.max(0, (vh?.seatCapacity ?? 14) - activeCount);
                  return (
                    <tr key={tr.id} className={activeTrip?.id === tr.id ? 'row-selected' : ''}>
                      <td><strong>{tr.id}</strong></td>
                      <td>
                        <MapPin size={12} aria-hidden="true" /> {rt?.originName} → {rt?.destName}
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                          {vh?.vehicleType} · Stops: {rt?.stops.join(', ')}
                        </div>
                      </td>
                      <td className="tabular">{tr.plannedDeparture}</td>
                      <td className="tabular"><strong>{free}</strong>/{vh?.seatCapacity}</td>
                      <td className="tabular">{rt?.officialFare} ETB</td>
                      <td><TripStatusBadge status={tr.status} isFlagged={tr.isFlagged} /></td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setSelectedTripId(tr.id);
                            setSelectedSeats([]);
                          }}
                        >
                          Seats
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            {activeTrip ? `Reserve Seat(s) on ${activeTrip.id}` : 'Select a Trip'}
            {activeRoute && <span className="pill pill-blue">{activeRoute.officialFare} ETB / seat</span>}
          </div>
          {activeTrip ? (
            <form onSubmit={handleLockForPayment}>
              <div className="field" style={{ marginBottom: 12 }}>
                <label>
                  Select Seats ({activeVehicle?.vehicleType}, {activeVehicle?.seatCapacity} seats total)
                </label>
                <div className="coach-shell">
                  <div className="coach-front">
                    <span>Front · {activeVehicle?.plateNo}</span>
                    <span>Selected: {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}</span>
                  </div>
                  <div className="seat-grid">
                    {Array.from({ length: activeVehicle?.seatCapacity ?? 14 }, (_, i) => i + 1).map((sn) => {
                      const isTaken = takenSeats.has(sn);
                      const isHeld = heldSeats.has(sn);
                      const isSel = selectedSeats.includes(sn);
                      return (
                        <button
                          type="button"
                          key={sn}
                          disabled={isTaken || isHeld}
                          className={`seat-btn ${isTaken ? 'taken' : isHeld ? 'held' : isSel ? 'selected' : ''}`}
                          onClick={() => toggleSeat(sn)}
                        >
                          {sn}
                        </button>
                      );
                    })}
                  </div>
                  <div className="seat-legend">
                    <span className="legend-item"><span className="legend-swatch" style={{ background: '#fff' }} /> Free</span>
                    <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--brand-blue)' }} /> Selected</span>
                    <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--brand-gold-soft)' }} /> Held (10m)</span>
                    <span className="legend-item"><span className="legend-swatch" style={{ background: '#e5e7eb' }} /> Taken</span>
                  </div>
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="pax-name">Passenger Name *</label>
                  <input id="pax-name" required value={pName} onChange={(e) => setPName(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="pax-phone">Phone Number *</label>
                  <input id="pax-phone" required value={pPhone} onChange={(e) => setPPhone(e.target.value)} placeholder="+2519..." />
                </div>
              </div>

              <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div className="tabular" style={{ fontWeight: 700 }}>
                  Total: {totalDue} ETB ({selectedSeats.length} seat{selectedSeats.length === 1 ? '' : 's'})
                </div>
                <button className="btn btn-primary" type="submit" disabled={selectedSeats.length === 0}>
                  <CreditCard size={15} aria-hidden="true" /> {t.common.reserve}
                </button>
              </div>
            </form>
          ) : (
            <p style={{ color: 'var(--ink-muted)' }}>No trips match the selected filter.</p>
          )}
        </div>
      </div>

      {/* 10-Minute Transactional Seat Hold & Mobile Money Checkout Dialog */}
      <ModalDialog
        open={holdIds.length > 0}
        onClose={handleSimulateFailure}
        title="Digital Mobile Money Checkout (10-Min Seat Lock)"
        lightDismiss={false}
      >
        <div className="alert alert-warn" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <span>
            <Clock size={15} aria-hidden="true" style={{ verticalAlign: 'text-bottom', marginInlineEnd: 6 }} />
            PostgreSQL Row Lock Active — expires automatically if unpaid
          </span>
          <strong className="mono tabular">{mm}:{ss}</strong>
        </div>

        <p style={{ margin: '0 0 12px', fontSize: 13.5 }}>
          Holding seat(s) <strong>{heldRecords.map((r) => `#${r.seatNo}`).join(', ')}</strong> on{' '}
          <strong>{heldRecords[0]?.tripId}</strong> · Total Official Fare:{' '}
          <strong className="tabular">{heldDue} ETB</strong>
        </p>

        <fieldset style={{ border: '1px solid var(--border)', borderRadius: 6, padding: 12, marginBottom: 14 }}>
          <legend style={{ fontWeight: 700, fontSize: 12.5, paddingInline: 6 }}>Select Payment Channel</legend>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(['Telebirr', 'CBE Birr', 'M-Pesa'] as const).map((provider) => (
              <label key={provider} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13.5 }}>
                <input
                  type="radio"
                  name="payMethod"
                  checked={payMethod === provider}
                  onChange={() => setPayMethod(provider)}
                />
                <span>{provider} (Mobile Money)</span>
              </label>
            ))}
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ink-muted)', cursor: 'not-allowed', fontSize: 13 }}>
              <input type="radio" name="payMethod" disabled />
              <span>Pay at Station — Disabled on self-service channels (FR-07)</span>
            </label>
          </div>
        </fieldset>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={handleSimulateFailure}>
            <XCircle size={14} aria-hidden="true" /> Simulate Timeout / Decline
          </button>
          <button type="button" className="btn btn-primary" onClick={handleConfirmPayment}>
            <CheckCircle2 size={14} aria-hidden="true" /> Pay {heldDue} ETB via {payMethod}
          </button>
        </div>
      </ModalDialog>
    </div>
  );
};
