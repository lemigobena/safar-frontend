import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, CreditCard, Printer, ShieldCheck, UserPlus, XCircle } from 'lucide-react';
import { useSafar } from '../context/SafarContext';
import { TRANSLATIONS } from '../data/i18n';

export const StationOperatorPages: React.FC<{ activeTab: string; onNavigate: (t: string) => void }> = ({
  activeTab,
  onNavigate,
}) => {
  const {
    language,
    trips,
    routes,
    drivers,
    vehicles,
    reservations,
    stations,
    registerDriverAndVehicle,
    bookWalkInSeat,
    approveOrRejectDeparture,
    recordCorrection,
    cancelReservation,
  } = useSafar();
  const t = TRANSLATIONS[language];

  const [selectedTripId, setSelectedTripId] = useState<string>(trips[0]?.id ?? '');
  const [rejectReason, setRejectReason] = useState('');
  const [correctionNote, setCorrectionNote] = useState('');
  const [slipTripId, setSlipTripId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Driver Registration Form State (with National ID)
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
  const [walkInTripId, setWalkInTripId] = useState(trips.find((tr) => tr.status === 'Boarding' || tr.status === 'Announced')?.id ?? trips[0]?.id ?? '');
  const [walkInSeat, setWalkInSeat] = useState<number | null>(null);
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');

  const getRoute = (id: string) => routes.find((r) => r.id === id);
  const getDriver = (id: string) => drivers.find((d) => d.id === id);
  const getVehicle = (id: string) => vehicles.find((v) => v.id === id);
  const getStation = (id: string) => stations.find((s) => s.id === id);
  const tripBookings = (tripId: string) => reservations.filter((r) => r.tripId === tripId && r.status === 'Confirmed');

  const statusPill = (status: string, isFlagged: boolean) => {
    if (isFlagged) return <span className="pill pill-red">FLAGGED</span>;
    if (status === 'Approved') return <span className="pill pill-green">Approved</span>;
    if (status === 'Boarding') return <span className="pill pill-amber">Boarding</span>;
    if (status === 'Rejected' || status === 'Cancelled') return <span className="pill pill-red">{status}</span>;
    return <span className="pill pill-blue">{status}</span>;
  };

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
            <h2>{t.nav.drivers}</h2>
            <p>{t.common.driverRegNote}</p>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}
        <div className="card">
          <h3 className="card-title">
            <span><UserPlus size={16} /> Register New Driver (with National ID) &amp; Vehicle</span>
          </h3>
          <form onSubmit={handleRegister}>
            <div className="form-grid">
              <div className="field">
                <label>Driver National ID (Mandatory) *</label>
                <input required placeholder="e.g. NID-1995-4412-09" value={drvForm.nationalId} onChange={(e) => setDrvForm({ ...drvForm, nationalId: e.target.value })} />
              </div>
              <div className="field">
                <label>Full Name *</label>
                <input required placeholder="Full Name" value={drvForm.name} onChange={(e) => setDrvForm({ ...drvForm, name: e.target.value })} />
              </div>
              <div className="field">
                <label>Phone Number *</label>
                <input required placeholder="+2519..." value={drvForm.phone} onChange={(e) => setDrvForm({ ...drvForm, phone: e.target.value })} />
              </div>
              <div className="field">
                <label>Driving License No *</label>
                <input required placeholder="DL-..." value={drvForm.licenseNo} onChange={(e) => setDrvForm({ ...drvForm, licenseNo: e.target.value })} />
              </div>
              <div className="field">
                <label>License Expiry *</label>
                <input type="date" required value={drvForm.licenseExpiry} onChange={(e) => setDrvForm({ ...drvForm, licenseExpiry: e.target.value })} />
              </div>
              <div className="field">
                <label>Association</label>
                <input placeholder="Independent or Association" value={drvForm.association} onChange={(e) => setDrvForm({ ...drvForm, association: e.target.value })} />
              </div>
              <div className="field">
                <label>Vehicle Plate No *</label>
                <input required placeholder="AA-3-XXXXX" value={drvForm.plateNo} onChange={(e) => setDrvForm({ ...drvForm, plateNo: e.target.value })} />
              </div>
              <div className="field">
                <label>Vehicle Type *</label>
                <select value={drvForm.vehicleType} onChange={(e) => setDrvForm({ ...drvForm, vehicleType: e.target.value as 'Bus' | 'Minibus' | 'Car' })}>
                  <option value="Minibus">Minibus</option>
                  <option value="Bus">Bus</option>
                  <option value="Car">Car</option>
                </select>
              </div>
              <div className="field">
                <label>Seat Capacity *</label>
                <input type="number" min={4} max={65} required value={drvForm.seatCapacity} onChange={(e) => setDrvForm({ ...drvForm, seatCapacity: Number(e.target.value) })} />
              </div>
              <div className="field">
                <label>Operating Permit No *</label>
                <input required placeholder="OP-2026-..." value={drvForm.permitNo} onChange={(e) => setDrvForm({ ...drvForm, permitNo: e.target.value })} />
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              <button className="btn btn-primary" type="submit">Register Driver &amp; Vehicle</button>
            </div>
          </form>
        </div>

        <div className="card">
          <h3 className="card-title">Registered Drivers &amp; Vehicles ({drivers.length})</h3>
          <div className="table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Driver ID</th>
                  <th>National ID</th>
                  <th>Name &amp; Phone</th>
                  <th>License &amp; Expiry</th>
                  <th>Vehicle Plate</th>
                  <th>Capacity</th>
                  <th>Registered By</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => {
                  const v = vehicles.find((vh) => vh.driverId === d.id);
                  const expired = new Date(d.licenseExpiry) < new Date();
                  return (
                    <tr key={d.id}>
                      <td><b>{d.id}</b></td>
                      <td><code>{d.nationalId}</code></td>
                      <td>{d.name}<br /><span style={{ color: '#64748b', fontSize: 12 }}>{d.phone}</span></td>
                      <td>
                        {d.licenseNo}{' '}
                        <span className={`pill ${expired ? 'pill-red' : 'pill-green'}`}>
                          {expired ? `Expired (${d.licenseExpiry})` : `Valid (${d.licenseExpiry})`}
                        </span>
                      </td>
                      <td>{v ? `${v.plateNo} (${v.vehicleType})` : '—'}</td>
                      <td>{v?.seatCapacity ?? '—'} seats</td>
                      <td>{d.registeredByOperatorId}</td>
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
    const takenSeats = new Set(tripBookings(walkInTripId).map((r) => r.seatNo));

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
            <h2>{t.nav.walkins}</h2>
            <p>Station Operators reserve seats for walk-in passengers and manage station payments &amp; refunds.</p>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

        <div className="grid-2">
          <div className="card">
            <h3 className="card-title">Reserve Walk-in Seat &amp; Record Station Payment</h3>
            <form onSubmit={handleWalkIn}>
              <div className="field" style={{ marginBottom: 10 }}>
                <label>Select Active Trip</label>
                <select value={walkInTripId} onChange={(e) => { setWalkInTripId(e.target.value); setWalkInSeat(null); }}>
                  {trips.filter((tr) => tr.status !== 'Cancelled' && tr.status !== 'Departed').map((tr) => {
                    const rt = getRoute(tr.routeId);
                    return (
                      <option key={tr.id} value={tr.id}>
                        {tr.id} — {rt?.originName} → {rt?.destName} ({tr.plannedDeparture}) [{rt?.officialFare} ETB]
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="field" style={{ marginBottom: 10 }}>
                <label>Select Available Seat (Capacity: {cap})</label>
                <div className="seat-grid">
                  {Array.from({ length: Math.min(cap, 20) }, (_, i) => i + 1).map((sn) => {
                    const isTaken = takenSeats.has(sn);
                    return (
                      <button
                        type="button"
                        key={sn}
                        disabled={isTaken}
                        className={`seat-btn ${isTaken ? 'taken' : walkInSeat === sn ? 'selected' : ''}`}
                        onClick={() => setWalkInSeat(sn)}
                      >
                        {sn}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Passenger Name *</label>
                  <input required value={walkInName} onChange={(e) => setWalkInName(e.target.value)} placeholder="Walk-in Passenger" />
                </div>
                <div className="field">
                  <label>Phone Number *</label>
                  <input required value={walkInPhone} onChange={(e) => setWalkInPhone(e.target.value)} placeholder="+2519..." />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <button className="btn btn-primary" type="submit" disabled={!walkInSeat}>
                  <CreditCard size={15} /> Book Walk-in Seat &amp; Mark Paid
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <h3 className="card-title">Station Payment &amp; Refund Ledger</h3>
            <div className="table-wrap">
              <table className="erp-table">
                <thead>
                  <tr><th>Code</th><th>Trip / Seat</th><th>Channel</th><th>Amount</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {reservations.map((r) => (
                    <tr key={r.id}>
                      <td><b>{r.bookingCode}</b><br /><span style={{ fontSize: 11.5, color: '#64748b' }}>{r.passengerName}</span></td>
                      <td>{r.tripId} · Seat {r.seatNo}</td>
                      <td><span className="pill pill-gray">{r.channel}</span></td>
                      <td>{r.amount} ETB</td>
                      <td><span className={`pill ${r.paymentStatus === 'Paid' ? 'pill-green' : 'pill-amber'}`}>{r.paymentStatus}</span></td>
                      <td>
                        {r.status === 'Confirmed' && (
                          <button className="btn btn-outline btn-sm" onClick={() => cancelReservation(r.id)}>Refund</button>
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

  if (activeTab === 'departures' || activeTab === 'flagged') {
    const list = activeTab === 'flagged' ? trips.filter((tr) => tr.isFlagged) : trips;
    const focusTrip = trips.find((tr) => tr.id === selectedTripId) ?? list[0];
    const focusRoute = focusTrip ? getRoute(focusTrip.routeId) : undefined;
    const focusDriver = focusTrip ? getDriver(focusTrip.driverId) : undefined;
    const focusVehicle = focusTrip ? getVehicle(focusTrip.vehicleId) : undefined;
    const focusManifest = focusTrip ? tripBookings(focusTrip.id) : [];

    return (
      <div>
        <div className="page-header">
          <div>
            <h2>{activeTab === 'flagged' ? t.nav.flagged : t.nav.departures}</h2>
            <p>Verify vehicle, driver National ID, license validity, and manifest before approving departure.</p>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

        <div className="grid-2">
          <div className="card">
            <h3 className="card-title">Departures Queue ({list.length})</h3>
            <div className="table-wrap">
              <table className="erp-table">
                <thead><tr><th>Trip</th><th>Route</th><th>Plate</th><th>Status</th><th>Select</th></tr></thead>
                <tbody>
                  {list.map((tr) => {
                    const rt = getRoute(tr.routeId);
                    const vh = getVehicle(tr.vehicleId);
                    return (
                      <tr key={tr.id}>
                        <td><b>{tr.id}</b><br /><span style={{ fontSize: 11.5, color: '#64748b' }}>{tr.plannedDeparture}</span></td>
                        <td>{rt?.originName} → {rt?.destName}</td>
                        <td>{vh?.plateNo}</td>
                        <td>{statusPill(tr.status, tr.isFlagged)}</td>
                        <td>
                          <button className="btn btn-outline btn-sm" onClick={() => setSelectedTripId(tr.id)}>Inspect</button>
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
              <h3 className="card-title">
                <span>Digital Departure Record: {focusTrip.id}</span>
                {statusPill(focusTrip.status, focusTrip.isFlagged)}
              </h3>
              <p><b>Route:</b> {focusRoute?.originName} → {focusRoute?.destName} ({focusRoute?.officialFare} ETB)</p>
              <p><b>Driver:</b> {focusDriver?.name} · <b>National ID:</b> <code>{focusDriver?.nationalId}</code></p>
              <p><b>License:</b> {focusDriver?.licenseNo} (Exp: {focusDriver?.licenseExpiry}) · <b>Vehicle:</b> {focusVehicle?.plateNo} ({focusVehicle?.seatCapacity} seats)</p>
              <p><b>Booked Passengers ({focusManifest.length}):</b> {focusManifest.map((m) => `Seat ${m.seatNo}: ${m.passengerName} (${m.channel})`).join(', ') || 'None yet'}</p>
              {focusTrip.approvalCode && (
                <div className="alert alert-success" style={{ justifyContent: 'space-between' }}>
                  <span><ShieldCheck size={16} /> Approved by {focusTrip.approvedBy} · Code: <b>{focusTrip.approvalCode}</b></span>
                  <button className="btn btn-outline btn-sm" onClick={() => setSlipTripId(focusTrip.id)}>
                    <Printer size={13} /> Print Approval Slip
                  </button>
                </div>
              )}
              {focusTrip.isFlagged && (
                <div className="alert alert-error" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                  <div><AlertTriangle size={16} /> {focusTrip.flagReason}</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      style={{ flex: 1, padding: '5px 8px', borderRadius: 5, border: '1px solid #fca5a5' }}
                      placeholder="Record post-departure correction note..."
                      value={correctionNote}
                      onChange={(e) => setCorrectionNote(e.target.value)}
                    />
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        recordCorrection(focusTrip.id, correctionNote);
                        setCorrectionNote('');
                        setFeedback({ ok: true, msg: `Correction recorded for ${focusTrip.id} in immutable Audit_Logs.` });
                      }}
                    >
                      Save Correction
                    </button>
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  className="btn btn-primary"
                  onClick={() => setFeedback(approveOrRejectDeparture(focusTrip.id, 'Approved'))}
                >
                  <CheckCircle2 size={15} /> {t.common.approve}
                </button>
                <input
                  style={{ padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: 6, flex: 1, minWidth: 140 }}
                  placeholder="Rejection reason..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
                <button
                  className="btn btn-danger"
                  onClick={() => setFeedback(approveOrRejectDeparture(focusTrip.id, 'Rejected', rejectReason))}
                >
                  <XCircle size={15} /> {t.common.reject}
                </button>
              </div>
            </div>
          )}
        </div>

        {slipTripId && (() => {
          const st = trips.find((x) => x.id === slipTripId);
          const sr = st ? getRoute(st.routeId) : undefined;
          const sd = st ? getDriver(st.driverId) : undefined;
          const sv = st ? getVehicle(st.vehicleId) : undefined;
          if (!st) return null;
          return (
            <div className="modal-backdrop" onClick={() => setSlipTripId(null)}>
              <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                <h3 style={{ marginTop: 0 }}>SAFAR Digital Departure Approval Slip</h3>
                <p><b>Approval Code:</b> <code style={{ fontSize: 14 }}>{st.approvalCode}</code></p>
                <p><b>Trip:</b> {st.id} · {sr?.originName} → {sr?.destName} ({st.plannedDeparture})</p>
                <p><b>Driver:</b> {sd?.name} (NID: <code>{sd?.nationalId}</code>)</p>
                <p><b>Vehicle:</b> {sv?.plateNo} ({sv?.vehicleType})</p>
                <p><b>Approved By:</b> {st.approvedBy} at {st.approvedAt}</p>
                <div style={{ display: 'flex', gap: 8, marginTop: 14, justifyContent: 'flex-end' }}>
                  <button className="btn btn-outline" onClick={() => setSlipTripId(null)}>Close</button>
                  <button className="btn btn-primary" onClick={() => window.print()}><Printer size={14} /> Print</button>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    );
  }

  // Default: Station Dashboard
  const pendingCount = trips.filter((tr) => tr.status === 'Boarding' || tr.status === 'Announced').length;
  const approvedCount = trips.filter((tr) => tr.status === 'Approved').length;
  const flaggedCount = trips.filter((tr) => tr.isFlagged).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>{t.nav.dashboard}</h2>
          <p>Live Digital Departure Records across Mercato &amp; Kaliti Terminals</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline" onClick={() => onNavigate('drivers')}>+ Register Driver (NID)</button>
          <button className="btn btn-primary" onClick={() => onNavigate('walkins')}>+ Walk-in Booking</button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card blue"><div className="kpi-label">Pending Approval</div><div className="kpi-value">{pendingCount}</div></div>
        <div className="kpi-card"><div className="kpi-label">Approved Today</div><div className="kpi-value">{approvedCount}</div></div>
        <div className="kpi-card red"><div className="kpi-label">Unapproved Flags</div><div className="kpi-value">{flaggedCount}</div></div>
        <div className="kpi-card amber"><div className="kpi-label">Total Active Bookings</div><div className="kpi-value">{reservations.filter((r) => r.status === 'Confirmed').length}</div></div>
      </div>

      <div className="card">
        <h3 className="card-title">Today's Digital Departure Records</h3>
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Trip ID</th>
                <th>Route</th>
                <th>Departure</th>
                <th>Driver (National ID)</th>
                <th>Vehicle</th>
                <th>Seats</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {trips.map((tr) => {
                const rt = getRoute(tr.routeId);
                const dr = getDriver(tr.driverId);
                const vh = getVehicle(tr.vehicleId);
                const booked = tripBookings(tr.id).length;
                return (
                  <tr key={tr.id}>
                    <td><b>{tr.id}</b></td>
                    <td>{rt?.originName} → {rt?.destName}</td>
                    <td>{tr.plannedDeparture}</td>
                    <td>{dr?.name}<br /><code style={{ fontSize: 11 }}>{dr?.nationalId}</code></td>
                    <td>{vh?.plateNo} ({vh?.vehicleType})</td>
                    <td>{booked}/{vh?.seatCapacity}</td>
                    <td>{statusPill(tr.status, tr.isFlagged)}</td>
                    <td>
                      <button
                        className="btn btn-blue btn-sm"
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
