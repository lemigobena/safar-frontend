import React, { useState } from 'react';
import {
  AlertTriangle,
  Bus,
  CheckCircle2,
  CreditCard,
  Printer,
  ShieldCheck,
  UserPlus,
  XCircle,
} from 'lucide-react';
import motLogo from '../assets/mot-logo.png';
import { getTodayIsoDate, isSeatActiveLock } from '../utils/safarHelpers';
import { useSafar } from '../context/useSafar';
import { TRANSLATIONS } from '../data/i18n';
import { ModalDialog } from './ModalDialog';
import { PaymentStatusBadge, TripStatusBadge } from './StatusBadge';

export const StationOperatorPages: React.FC<{ activeTab: string; onNavigate: (t: string) => void }> = ({
  activeTab,
  onNavigate,
}) => {
  const {
    language,
    currentUser,
    trips,
    routes,
    drivers,
    vehicles,
    reservations,
    stations,
    registerDriverAndVehicle,
    toggleDriverStatus,
    bookWalkInSeat,
    approveOrRejectDeparture,
    advanceTripStatus,
    cancelReservation,
    settleRefund,
  } = useSafar();
  const t = TRANSLATIONS[language];

  const [stationFilter, setStationFilter] = useState<string>(currentUser?.stationId ?? 'ALL');
  const [selectedTripId, setSelectedTripId] = useState<string>(trips[0]?.id ?? '');
  const [rejectReason, setRejectReason] = useState('');
  const [slipTripId, setSlipTripId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Driver Registration Form State
  const [drvForm, setDrvForm] = useState({
    nationalId: '',
    name: '',
    phone: '',
    licenseNo: '',
    licenseExpiry: '2028-12-31',
    association: '',
    plateNo: '',
    vehicleType: 'Minibus' as 'Bus' | 'Minibus' | 'Car',
    seatCapacity: 14,
    permitNo: '',
    permitExpiry: '2028-12-31',
  });

  // Walk-in Booking Form State
  const [walkInTripId, setWalkInTripId] = useState(
    trips.find((tr) => tr.status === 'Boarding' || tr.status === 'Announced')?.id ?? trips[0]?.id ?? ''
  );
  const [walkInSeat, setWalkInSeat] = useState<number | null>(null);
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');

  const getRoute = (id: string) => routes.find((r) => r.id === id);
  const getDriver = (id: string) => drivers.find((d) => d.id === id);
  const getVehicle = (id: string) => vehicles.find((v) => v.id === id);
  const getStation = (id: string) => stations.find((s) => s.id === id);
  const activeSeatsForTrip = (tripId: string) =>
    reservations.filter((r) => r.tripId === tripId && isSeatActiveLock(r));
  const [today] = useState(getTodayIsoDate);

  const visibleTrips = trips.filter((tr) => stationFilter === 'ALL' || tr.stationId === stationFilter);

  if (activeTab === 'drivers') {
    const handleRegister = (e: React.FormEvent) => {
      e.preventDefault();
      const res = registerDriverAndVehicle(drvForm);
      setFeedback(res);
      if (res.ok) {
        setDrvForm({
          nationalId: '',
          name: '',
          phone: '',
          licenseNo: '',
          licenseExpiry: '2028-12-31',
          association: '',
          plateNo: '',
          vehicleType: 'Minibus',
          seatCapacity: 14,
          permitNo: '',
          permitExpiry: '2028-12-31',
        });
      }
    };

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.drivers}</h1>
            <p>{t.common.driverRegNote}</p>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

        <div className="card">
          <div className="card-title">
            <span className="card-title-inner">
              <UserPlus size={16} color="var(--brand-blue)" aria-hidden="true" />
              Register Driver (Mandatory National ID) &amp; Vehicle
            </span>
          </div>
          <form onSubmit={handleRegister}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="drv-nid">Driver National ID (FAN/NID) *</label>
                <input id="drv-nid" required placeholder="e.g. NID-1995-4412-09" value={drvForm.nationalId} onChange={(e) => setDrvForm({ ...drvForm, nationalId: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="drv-name">Full Name *</label>
                <input id="drv-name" required placeholder="Full Name" value={drvForm.name} onChange={(e) => setDrvForm({ ...drvForm, name: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="drv-phone">Phone Number (+251...) *</label>
                <input id="drv-phone" required placeholder="+2519..." value={drvForm.phone} onChange={(e) => setDrvForm({ ...drvForm, phone: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="drv-lic">Driving License No *</label>
                <input id="drv-lic" required placeholder="DL-..." value={drvForm.licenseNo} onChange={(e) => setDrvForm({ ...drvForm, licenseNo: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="drv-lic-exp">License Expiry *</label>
                <input id="drv-lic-exp" type="date" required value={drvForm.licenseExpiry} onChange={(e) => setDrvForm({ ...drvForm, licenseExpiry: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="drv-assoc">Association</label>
                <input id="drv-assoc" placeholder="Independent or Association" value={drvForm.association} onChange={(e) => setDrvForm({ ...drvForm, association: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="veh-plate">Vehicle Plate No *</label>
                <input id="veh-plate" required placeholder="AA-3-XXXXX" value={drvForm.plateNo} onChange={(e) => setDrvForm({ ...drvForm, plateNo: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="veh-type">Vehicle Type *</label>
                <select id="veh-type" value={drvForm.vehicleType} onChange={(e) => setDrvForm({ ...drvForm, vehicleType: e.target.value as 'Bus' | 'Minibus' | 'Car' })}>
                  <option value="Minibus">Minibus</option>
                  <option value="Bus">Bus</option>
                  <option value="Car">Car</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="veh-cap">Seat Capacity *</label>
                <input id="veh-cap" type="number" min={4} max={65} required value={drvForm.seatCapacity} onChange={(e) => setDrvForm({ ...drvForm, seatCapacity: Number(e.target.value) })} />
              </div>
              <div className="field">
                <label htmlFor="veh-permit">Operating Permit No *</label>
                <input id="veh-permit" required placeholder="OP-2026-..." value={drvForm.permitNo} onChange={(e) => setDrvForm({ ...drvForm, permitNo: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="veh-permit-exp">Permit Expiry *</label>
                <input id="veh-permit-exp" type="date" required value={drvForm.permitExpiry} onChange={(e) => setDrvForm({ ...drvForm, permitExpiry: e.target.value })} />
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              <button className="btn btn-primary" type="submit">Register Driver &amp; Vehicle</button>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-title">Registered Drivers &amp; Vehicles ({drivers.length})</div>
          <div className="table-region" tabIndex={0} role="region" aria-label="Registered drivers">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">National ID</th>
                  <th scope="col">Driver</th>
                  <th scope="col">License</th>
                  <th scope="col">Vehicle &amp; Permit</th>
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => {
                  const v = vehicles.find((vh) => vh.driverId === d.id);
                  const licExpired = d.licenseExpiry < today;
                  const permExpired = v ? v.permitExpiry < today : false;
                  return (
                    <tr key={d.id}>
                      <td><strong>{d.id}</strong></td>
                      <td><code className="mono">{d.nationalId}</code></td>
                      <td>
                        {d.name}
                        <div style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>{d.phone}</div>
                      </td>
                      <td>
                        {d.licenseNo}{' '}
                        <span className={`pill ${licExpired ? 'pill-red' : 'pill-green'}`}>
                          {licExpired ? `Expired ${d.licenseExpiry}` : `Exp ${d.licenseExpiry}`}
                        </span>
                      </td>
                      <td>
                        {v ? `${v.plateNo} (${v.vehicleType}, ${v.seatCapacity} seats)` : '—'}
                        {v && (
                          <div style={{ marginTop: 2 }}>
                            <span className={`pill ${permExpired ? 'pill-red' : 'pill-gray'}`}>
                              {v.permitNo} · {permExpired ? 'Permit Expired' : `Exp ${v.permitExpiry}`}
                            </span>
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={`pill ${d.status === 'Active' ? 'pill-green' : 'pill-red'}`}>
                          {d.status}
                        </span>
                      </td>
                      <td>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleDriverStatus(d.id)}>
                          {d.status === 'Active' ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'walkins') {
    const activeTrip = trips.find((tr) => tr.id === walkInTripId);
    const veh = activeTrip ? getVehicle(activeTrip.vehicleId) : undefined;
    const cap = veh?.seatCapacity ?? 14;
    const activeRes = activeSeatsForTrip(walkInTripId);
    const takenSeats = new Set(activeRes.filter((r) => r.status === 'Confirmed').map((r) => r.seatNo));
    const heldSeats = new Set(activeRes.filter((r) => r.status === 'Held').map((r) => r.seatNo));

    const handleWalkIn = (e: React.FormEvent) => {
      e.preventDefault();
      if (!walkInSeat) return;
      const res = bookWalkInSeat({
        tripId: walkInTripId,
        seatNo: walkInSeat,
        passengerName: walkInName,
        passengerPhone: walkInPhone,
        boardingPoint: getStation(activeTrip?.stationId ?? '')?.name ?? 'Main Gate',
      });
      setFeedback(res);
      if (res.ok) {
        setWalkInSeat(null);
        setWalkInName('');
        setWalkInPhone('');
      }
    };

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.walkins}</h1>
            <p>Reserve walk-in passenger seats (all vehicle capacities supported) and settle station payments &amp; refunds.</p>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

        <div className="grid-split">
          <div className="card">
            <div className="card-title">Walk-in Seat Desk</div>
            <form onSubmit={handleWalkIn}>
              <div className="field" style={{ marginBottom: 12 }}>
                <label htmlFor="walkin-trip">Select Active Trip</label>
                <select
                  id="walkin-trip"
                  value={walkInTripId}
                  onChange={(e) => {
                    setWalkInTripId(e.target.value);
                    setWalkInSeat(null);
                  }}
                >
                  {trips
                    .filter((tr) => !['Cancelled', 'Departed', 'Arrived', 'Rejected'].includes(tr.status))
                    .map((tr) => {
                      const rt = getRoute(tr.routeId);
                      const vh = getVehicle(tr.vehicleId);
                      return (
                        <option key={tr.id} value={tr.id}>
                          {tr.id} — {rt?.originName} → {rt?.destName} ({tr.plannedDeparture}, {vh?.seatCapacity} seats, {rt?.officialFare} ETB)
                        </option>
                      );
                    })}
                </select>
              </div>

              <div className="field" style={{ marginBottom: 12 }}>
                <label>Seat Map ({cap} total seats · {cap - takenSeats.size - heldSeats.size} free)</label>
                <div className="coach-shell">
                  <div className="coach-front">
                    <span>Driver / Front Gate</span>
                    <span>{veh?.plateNo}</span>
                  </div>
                  <div className="seat-grid">
                    {Array.from({ length: cap }, (_, i) => i + 1).map((sn) => {
                      const isTaken = takenSeats.has(sn);
                      const isHeld = heldSeats.has(sn);
                      return (
                        <button
                          type="button"
                          key={sn}
                          disabled={isTaken || isHeld}
                          className={`seat-btn ${isTaken ? 'taken' : isHeld ? 'held' : walkInSeat === sn ? 'selected' : ''}`}
                          onClick={() => setWalkInSeat(sn)}
                        >
                          {sn}
                        </button>
                      );
                    })}
                  </div>
                  <div className="seat-legend">
                    <span className="legend-item"><span className="legend-swatch" style={{ background: '#fff' }} /> Free</span>
                    <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--brand-blue)' }} /> Selected</span>
                    <span className="legend-item"><span className="legend-swatch" style={{ background: 'var(--brand-gold-soft)' }} /> 10m Hold</span>
                    <span className="legend-item"><span className="legend-swatch" style={{ background: '#e5e7eb' }} /> Taken</span>
                  </div>
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="walkin-name">Passenger Name *</label>
                  <input id="walkin-name" required value={walkInName} onChange={(e) => setWalkInName(e.target.value)} placeholder="Walk-in Passenger" />
                </div>
                <div className="field">
                  <label htmlFor="walkin-phone">Phone Number *</label>
                  <input id="walkin-phone" required value={walkInPhone} onChange={(e) => setWalkInPhone(e.target.value)} placeholder="+2519..." />
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <button className="btn btn-primary" type="submit" disabled={!walkInSeat}>
                  <CreditCard size={15} aria-hidden="true" /> Book Seat {walkInSeat ?? ''} &amp; Collect Cash
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-title">Station Payment &amp; Refund Ledger ({reservations.length})</div>
            <div className="table-region" tabIndex={0} role="region" aria-label="Station payment and refund ledger">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">Code / Passenger</th>
                    <th scope="col">Trip / Seat</th>
                    <th scope="col">Method</th>
                    <th scope="col">Fare</th>
                    <th scope="col">Payment</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong>{r.bookingCode}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{r.passengerName}</div>
                      </td>
                      <td className="tabular">{r.tripId} · #{r.seatNo}</td>
                      <td>
                        <span className="pill pill-gray">{r.channel}</span>
                        <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{r.paymentMethod}</div>
                      </td>
                      <td className="tabular">{r.amount} ETB</td>
                      <td><PaymentStatusBadge status={r.paymentStatus} /></td>
                      <td>
                        {r.status === 'Confirmed' && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setFeedback(cancelReservation(r.id, 'Refunded at station desk'))}
                          >
                            Cancel &amp; Refund
                          </button>
                        )}
                        {r.paymentStatus === 'Refund Pending' && (
                          <button
                            type="button"
                            className="btn btn-gold btn-sm"
                            onClick={() => setFeedback(settleRefund(r.id))}
                          >
                            Settle Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'departures') {
    const focusTrip = trips.find((tr) => tr.id === selectedTripId) ?? visibleTrips[0];
    const focusRoute = focusTrip ? getRoute(focusTrip.routeId) : undefined;
    const focusDriver = focusTrip ? getDriver(focusTrip.driverId) : undefined;
    const focusVehicle = focusTrip ? getVehicle(focusTrip.vehicleId) : undefined;
    const focusManifest = focusTrip ? activeSeatsForTrip(focusTrip.id) : [];
    const canApproveOrReject = focusTrip ? !['Departed', 'Arrived', 'Cancelled'].includes(focusTrip.status) : false;

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.departures}</h1>
            <p>Verify vehicle, driver National ID, license/permit validity, and manifest before clearing departure.</p>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

        <div className="grid-split">
          <div className="card">
            <div className="card-title">Station Departures ({visibleTrips.length})</div>
            <div className="table-region" tabIndex={0} role="region" aria-label="Station departures list">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">Trip</th>
                    <th scope="col">Route</th>
                    <th scope="col">Plate</th>
                    <th scope="col">Status</th>
                    <th scope="col">Select</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleTrips.map((tr) => {
                    const rt = getRoute(tr.routeId);
                    const vh = getVehicle(tr.vehicleId);
                    return (
                      <tr key={tr.id} className={focusTrip?.id === tr.id ? 'row-selected' : ''}>
                        <td className="tabular">
                          <strong>{tr.id}</strong>
                          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{tr.plannedDeparture}</div>
                        </td>
                        <td>{rt?.originName} → {rt?.destName}</td>
                        <td>{vh?.plateNo}</td>
                        <td><TripStatusBadge status={tr.status} isFlagged={tr.isFlagged} /></td>
                        <td>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedTripId(tr.id)}>
                            Inspect
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {focusTrip && (
            <div className="card">
              <div className="card-title">
                <span>Digital Departure Record: {focusTrip.id}</span>
                <TripStatusBadge status={focusTrip.status} isFlagged={focusTrip.isFlagged} />
              </div>
              <p><strong>Route:</strong> {focusRoute?.originName} → {focusRoute?.destName} ({focusRoute?.officialFare} ETB)</p>
              <p><strong>Driver:</strong> {focusDriver?.name} · <strong>National ID:</strong> <code className="mono">{focusDriver?.nationalId}</code></p>
              <p>
                <strong>License:</strong> {focusDriver?.licenseNo} (Exp: {focusDriver?.licenseExpiry}) ·{' '}
                <strong>Permit:</strong> {focusVehicle?.permitNo} (Exp: {focusVehicle?.permitExpiry})
              </p>
              <p>
                <strong>Booked Passengers ({focusManifest.length}/{focusVehicle?.seatCapacity}):</strong>{' '}
                {focusManifest.map((m) => `Seat ${m.seatNo}: ${m.passengerName} (${m.channel})`).join(', ') || 'None yet'}
              </p>

              {focusTrip.approvalCode && (
                <div className="alert alert-success" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>
                    <ShieldCheck size={16} aria-hidden="true" style={{ verticalAlign: 'text-bottom', marginInlineEnd: 5 }} />
                    Approved by {focusTrip.approvedBy} · Code: <strong className="mono">{focusTrip.approvalCode}</strong>
                  </span>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setSlipTripId(focusTrip.id)}>
                    <Printer size={13} aria-hidden="true" /> {t.common.printSlip}
                  </button>
                </div>
              )}

              {focusTrip.isFlagged && (
                <div className="alert alert-error">
                  <AlertTriangle size={16} aria-hidden="true" />
                  <span>{focusTrip.flagReason}</span>
                </div>
              )}

              {canApproveOrReject && (
                <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setFeedback(approveOrRejectDeparture(focusTrip.id, 'Approved'))}
                  >
                    <CheckCircle2 size={15} aria-hidden="true" /> {t.common.approve}
                  </button>
                  <input
                    aria-label="Rejection reason"
                    style={{ padding: '6px 10px', border: '1px solid var(--border-control)', borderRadius: 6, flex: '1 1 150px' }}
                    placeholder="Rejection reason..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => {
                      const res = approveOrRejectDeparture(focusTrip.id, 'Rejected', rejectReason);
                      setFeedback(res);
                      if (res.ok) setRejectReason('');
                    }}
                  >
                    <XCircle size={15} aria-hidden="true" /> {t.common.reject}
                  </button>
                </div>
              )}

              {/* Gate Lifecycle Transitions */}
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {focusTrip.status === 'Approved' && (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setFeedback(advanceTripStatus(focusTrip.id, 'Departed'))}>
                    <Bus size={13} aria-hidden="true" /> Mark Departed
                  </button>
                )}
                {focusTrip.status === 'Departed' && (
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setFeedback(advanceTripStatus(focusTrip.id, 'Arrived'))}>
                    <CheckCircle2 size={13} aria-hidden="true" /> Mark Arrived
                  </button>
                )}
                {(focusTrip.status === 'Boarding' || focusTrip.status === 'Announced') && (
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={() => setFeedback(advanceTripStatus(focusTrip.id, 'Departed', true))}
                  >
                    <AlertTriangle size={13} aria-hidden="true" /> Simulate Unapproved Exit (Test FR-12)
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Approval Slip Native Dialog */}
        <ModalDialog
          open={Boolean(slipTripId)}
          onClose={() => setSlipTripId(null)}
          title="SAFAR Digital Departure Approval Slip"
          footer={
            <>
              <button type="button" className="btn btn-outline" onClick={() => setSlipTripId(null)}>Close</button>
              <button type="button" className="btn btn-primary" onClick={() => window.print()}><Printer size={14} /> Print</button>
            </>
          }
        >
          {(() => {
            const st = trips.find((x) => x.id === slipTripId);
            if (!st) return null;
            const sr = getRoute(st.routeId);
            const sd = getDriver(st.driverId);
            const sv = getVehicle(st.vehicleId);
            return (
              <div>
                <img src={motLogo} alt="Ministry of Transport" style={{ height: 34, marginBottom: 10 }} />
                <p><strong>Approval Code:</strong> <code className="mono">{st.approvalCode}</code></p>
                <p><strong>Trip:</strong> {st.id} · {sr?.originName} → {sr?.destName} ({st.plannedDeparture})</p>
                <p><strong>Driver:</strong> {sd?.name} (NID: <code className="mono">{sd?.nationalId}</code>)</p>
                <p><strong>Vehicle:</strong> {sv?.plateNo} ({sv?.vehicleType})</p>
                <p><strong>Approved By:</strong> {st.approvedBy} at {st.approvedAt}</p>
              </div>
            );
          })()}
        </ModalDialog>
      </div>
    );
  }

  // DEFAULT: STATION OPERATOR DASHBOARD
  const pendingCount = visibleTrips.filter((tr) => tr.status === 'Boarding' || tr.status === 'Announced').length;
  const approvedCount = visibleTrips.filter((tr) => tr.status === 'Approved').length;
  const flaggedCount = visibleTrips.filter((tr) => tr.isFlagged).length;
  const pendingRefundsCount = reservations.filter((r) => r.paymentStatus === 'Refund Pending').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{t.nav.dashboard}</h1>
          <p>
            Station Operations Desk · Register drivers (National ID), sell walk-in tickets, and verify departures.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={() => onNavigate('drivers')}>
            + Register Driver (NID)
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('walkins')}>
            + Walk-in Booking
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card gold">
          <div className="kpi-card-top"><span className="kpi-label">Pending Approval</span><span className="kpi-dot" aria-hidden="true" /></div>
          <div className="kpi-value">{pendingCount}</div>
        </div>
        <div className="kpi-card success">
          <div className="kpi-card-top"><span className="kpi-label">Approved Ready</span><span className="kpi-dot" aria-hidden="true" /></div>
          <div className="kpi-value">{approvedCount}</div>
        </div>
        <div className="kpi-card danger">
          <div className="kpi-card-top"><span className="kpi-label">Flagged Departures</span><span className="kpi-dot" aria-hidden="true" /></div>
          <div className="kpi-value">{flaggedCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top"><span className="kpi-label">Pending Refunds</span><span className="kpi-dot" aria-hidden="true" /></div>
          <div className="kpi-value">{pendingRefundsCount}</div>
        </div>
      </div>

      <div className="card" style={{ padding: '12px 16px' }}>
        <div className="field" style={{ maxWidth: 340 }}>
          <label htmlFor="op-station-filter">Terminal Filter</label>
          <select id="op-station-filter" value={stationFilter} onChange={(e) => setStationFilter(e.target.value)}>
            <option value="ALL">{t.common.allStations}</option>
            {stations.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Digital Departure Records ({visibleTrips.length})</div>
        <div className="table-region" tabIndex={0} role="region" aria-label="Station digital departure records">
          <table className="erp-table">
            <thead>
              <tr>
                <th scope="col">Trip ID</th>
                <th scope="col">Route</th>
                <th scope="col">Departure</th>
                <th scope="col">Driver (NID)</th>
                <th scope="col">Vehicle</th>
                <th scope="col">Seats</th>
                <th scope="col">Status</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleTrips.map((tr) => {
                const rt = getRoute(tr.routeId);
                const dr = getDriver(tr.driverId);
                const vh = getVehicle(tr.vehicleId);
                const booked = activeSeatsForTrip(tr.id).length;
                return (
                  <tr key={tr.id}>
                    <td><strong>{tr.id}</strong></td>
                    <td>{rt?.originName} → {rt?.destName}</td>
                    <td className="tabular">{tr.plannedDeparture}</td>
                    <td>
                      {dr?.name}
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}><code className="mono">{dr?.nationalId}</code></div>
                    </td>
                    <td>{vh?.plateNo} ({vh?.vehicleType})</td>
                    <td className="tabular">{booked}/{vh?.seatCapacity}</td>
                    <td><TripStatusBadge status={tr.status} isFlagged={tr.isFlagged} /></td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setSelectedTripId(tr.id);
                          onNavigate('departures');
                        }}
                      >
                        Verify / Approve
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
