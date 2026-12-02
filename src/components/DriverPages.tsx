import React, { useState } from 'react';
import { Bell, CalendarPlus, ClipboardList, Info, TrendingUp, XCircle } from 'lucide-react';
import { isSeatActiveLock } from '../utils/safarHelpers';
import { useSafar } from '../context/useSafar';
import { TRANSLATIONS } from '../data/i18n';
import { ModalDialog } from './ModalDialog';
import { TripStatusBadge } from './StatusBadge';

export const DriverPages: React.FC<{ activeTab: string; onNavigate?: (t: string) => void }> = ({
  activeTab,
  onNavigate,
}) => {
  const {
    language,
    currentUser,
    routes,
    stations,
    drivers,
    vehicles,
    trips,
    reservations,
    tripRequests,
    announceTrip,
    reportDelayOrCancel,
  } = useSafar();
  const t = TRANSLATIONS[language];

  const [selectedDriverId, setSelectedDriverId] = useState(currentUser?.driverId ?? drivers[0]?.id ?? 'DRV-01');
  const [routeId, setRouteId] = useState(routes[0]?.id ?? 'RT-01');
  const [stationId, setStationId] = useState(stations[0]?.id ?? 'ST-01');
  const [travelDate, setTravelDate] = useState('2026-12-03');
  const [plannedDep, setPlannedDep] = useState('16:00');
  const [manifestTripId, setManifestTripId] = useState<string | null>(null);
  const [actionModal, setActionModal] = useState<{ tripId: string; type: 'Delayed' | 'Cancelled' } | null>(null);
  const [actionNote, setActionNote] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const activeDriver = drivers.find((d) => d.id === selectedDriverId);
  const driverVehicle = vehicles.find((v) => v.driverId === selectedDriverId);

  if (activeTab === 'announceTrip') {
    const handleAnnounce = (e: React.FormEvent) => {
      e.preventDefault();
      if (!driverVehicle) return;
      const res = announceTrip({
        routeId,
        stationId,
        driverId: selectedDriverId,
        vehicleId: driverVehicle.id,
        travelDate,
        plannedDeparture: plannedDep,
      });
      setFeedback(res);
    };

    const selectedRoute = routes.find((r) => r.id === routeId);

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.announceTrip}</h1>
            <p>{t.common.driverRegNote}</p>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

        <div className="card">
          <form onSubmit={handleAnnounce}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="drv-select">Driver Profile (Registered by Station Operator)</label>
                <select id="drv-select" value={selectedDriverId} onChange={(e) => setSelectedDriverId(e.target.value)}>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} (NID: {d.nationalId} · Exp {d.licenseExpiry})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="drv-veh">Registered Vehicle</label>
                <input
                  id="drv-veh"
                  readOnly
                  value={
                    driverVehicle
                      ? `${driverVehicle.plateNo} (${driverVehicle.vehicleType}, ${driverVehicle.seatCapacity} seats · Permit exp ${driverVehicle.permitExpiry})`
                      : 'None'
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="drv-route">Route (Official MoTL Fare)</label>
                <select
                  id="drv-route"
                  value={routeId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setRouteId(nextId);
                    const rt = routes.find((r) => r.id === nextId);
                    if (rt) setStationId(rt.originStationId);
                  }}
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>{r.originName} → {r.destName} ({r.officialFare} ETB)</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="drv-station">Departure Terminal</label>
                <select id="drv-station" value={stationId} onChange={(e) => setStationId(e.target.value)}>
                  {stations.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="drv-date">Departure Date</label>
                <input id="drv-date" type="date" required value={travelDate} onChange={(e) => setTravelDate(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="drv-time">Planned Departure Time</label>
                <input id="drv-time" type="time" required value={plannedDep} onChange={(e) => setPlannedDep(e.target.value)} />
              </div>
            </div>

            {selectedRoute && (
              <div className="alert alert-info" style={{ marginTop: 14, marginBottom: 0 }}>
                <Info size={16} aria-hidden="true" />
                <span>
                  Official Fare (read-only from MoTL): <strong>{selectedRoute.officialFare} ETB</strong> · Driver License: <strong>{activeDriver?.licenseNo}</strong> (Exp: {activeDriver?.licenseExpiry}).
                </span>
              </div>
            )}

            <div style={{ marginTop: 14 }}>
              <button className="btn btn-primary" type="submit">
                <CalendarPlus size={15} aria-hidden="true" /> Publish Intended Trip
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (activeTab === 'myTrips') {
    const myTrips = trips.filter((tr) => tr.driverId === selectedDriverId);
    const totalEarnings = myTrips.reduce((sum, tr) => {
      if (tr.status === 'Cancelled') return sum;
      const rt = routes.find((r) => r.id === tr.routeId);
      const count = reservations.filter((r) => r.tripId === tr.id && r.status === 'Confirmed').length;
      return sum + count * (rt?.officialFare ?? 0);
    }, 0);

    const manifestTrip = manifestTripId ? trips.find((tr) => tr.id === manifestTripId) : undefined;
    const manifestRows = manifestTrip
      ? reservations.filter((r) => r.tripId === manifestTrip.id && isSeatActiveLock(r))
      : [];

    const handleSubmitChange = (e: React.FormEvent) => {
      e.preventDefault();
      if (!actionModal) return;
      const res = reportDelayOrCancel(actionModal.tripId, actionModal.type, actionNote);
      setFeedback(res);
      if (res.ok) {
        setActionModal(null);
        setActionNote('');
      }
    };

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.myTrips}</h1>
            <p>Inspect passenger manifest (excluding payment credentials), recorded earnings, and report delays or cancellations.</p>
          </div>
          <div className="pill pill-green" style={{ fontSize: 13, padding: '6px 12px' }}>
            Recorded Fares: <strong className="tabular">{totalEarnings} ETB</strong>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

        <div className="card">
          <div className="field" style={{ maxWidth: 340, marginBottom: 14 }}>
            <label htmlFor="mytrips-drv">Driver Profile</label>
            <select id="mytrips-drv" value={selectedDriverId} onChange={(e) => setSelectedDriverId(e.target.value)}>
              {drivers.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.nationalId})</option>)}
            </select>
          </div>
          <div className="table-region" tabIndex={0} role="region" aria-label="Driver trips and manifest">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Trip</th>
                  <th scope="col">Route</th>
                  <th scope="col">Planned</th>
                  <th scope="col">Booked Seats</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {myTrips.map((tr) => {
                  const rt = routes.find((r) => r.id === tr.routeId);
                  const booked = reservations.filter((r) => r.tripId === tr.id && r.status === 'Confirmed');
                  const canUpdate = !['Departed', 'Arrived', 'Cancelled'].includes(tr.status);
                  return (
                    <tr key={tr.id}>
                      <td><strong>{tr.id}</strong></td>
                      <td>{rt?.originName} → {rt?.destName}</td>
                      <td className="tabular">{tr.travelDate} {tr.plannedDeparture}</td>
                      <td className="tabular">
                        <strong>{booked.length}</strong> seats
                        {booked.length > 0 && ` (${booked.map((b) => `S${b.seatNo}`).join(', ')})`}
                      </td>
                      <td>
                        <TripStatusBadge status={tr.status} isFlagged={tr.isFlagged} />
                        {tr.delayNote && <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>{tr.delayNote}</div>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setManifestTripId(tr.id)}>
                            <ClipboardList size={13} aria-hidden="true" /> Manifest
                          </button>
                          {canUpdate && (
                            <>
                              <button
                                type="button"
                                className="btn btn-gold btn-sm"
                                onClick={() => {
                                  setActionModal({ tripId: tr.id, type: 'Delayed' });
                                  setActionNote('Delayed 20 mins due to traffic');
                                }}
                              >
                                <Bell size={13} aria-hidden="true" /> Delay
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => {
                                  setActionModal({ tripId: tr.id, type: 'Cancelled' });
                                  setActionNote('');
                                }}
                              >
                                <XCircle size={13} aria-hidden="true" /> Cancel
                              </button>
                            </>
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

        {/* Manifest Modal (strictly excludes payment credentials per Inverse Requirement 3.5) */}
        <ModalDialog
          open={Boolean(manifestTrip)}
          onClose={() => setManifestTripId(null)}
          title={`Passenger Manifest — ${manifestTrip?.id ?? ''}`}
        >
          <p style={{ marginTop: 0, fontSize: 12.5, color: 'var(--ink-muted)' }}>
            Privacy rule: Drivers view seat &amp; boarding details only; passenger payment credentials are hidden.
          </p>
          {manifestRows.length === 0 ? (
            <p>No passengers booked yet.</p>
          ) : (
            <div className="table-region" tabIndex={0} role="region" aria-label="Trip passenger manifest">
              <table className="erp-table">
                <thead>
                  <tr><th scope="col">Seat</th><th scope="col">Passenger</th><th scope="col">Boarding Point</th><th scope="col">Channel</th></tr>
                </thead>
                <tbody>
                  {manifestRows.map((m) => (
                    <tr key={m.id}>
                      <td className="tabular"><strong>#{m.seatNo}</strong></td>
                      <td>{m.passengerName}<div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{m.passengerPhone}</div></td>
                      <td>{m.boardingPoint}</td>
                      <td><span className="pill pill-gray">{m.channel}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </ModalDialog>

        {/* Delay / Cancel Reason Modal */}
        <ModalDialog
          open={Boolean(actionModal)}
          onClose={() => setActionModal(null)}
          title={actionModal ? `Report ${actionModal.type} — ${actionModal.tripId}` : ''}
        >
          <form onSubmit={handleSubmitChange}>
            <div className="field" style={{ marginBottom: 14 }}>
              <label htmlFor="drv-change-note">
                {actionModal?.type === 'Delayed' ? 'New Estimate / Delay Reason *' : 'Cancellation Reason *'}
              </label>
              <textarea
                id="drv-change-note"
                required
                value={actionNote}
                onChange={(e) => setActionNote(e.target.value)}
                placeholder={
                  actionModal?.type === 'Delayed'
                    ? 'e.g. Estimated departure shifted to 10:15 due to road traffic'
                    : 'e.g. Mechanical issue — all booked passengers refunded'
                }
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn-outline" onClick={() => setActionModal(null)}>Close</button>
              <button type="submit" className={`btn ${actionModal?.type === 'Cancelled' ? 'btn-danger' : 'btn-gold'}`}>
                Notify Booked Passengers
              </button>
            </div>
          </form>
        </ModalDialog>
      </div>
    );
  }

  // DEFAULT: OUTBOUND & RETURN DEMAND VIEW
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{t.nav.demandView}</h1>
          <p>Aggregated passenger demand for both Outbound and Return directions (FR-04).</p>
        </div>
      </div>

      <div className="alert alert-info">
        <Info size={16} aria-hidden="true" style={{ marginTop: 2, flexShrink: 0 }} />
        <span>{t.common.driverIndepNote}</span>
      </div>

      <div className="grid-2">
        {routes.map((rt) => {
          const outReqs = tripRequests
            .filter((rq) => rq.routeId === rt.id && rq.direction === 'Outbound')
            .reduce((s, r) => s + r.seatCount, 0);
          const retReqs = tripRequests
            .filter((rq) => rq.routeId === rt.id && rq.direction === 'Return')
            .reduce((s, r) => s + r.seatCount, 0);
          const activeBookings = trips
            .filter((tr) => tr.routeId === rt.id && tr.status !== 'Cancelled')
            .reduce((s, tr) => s + reservations.filter((r) => r.tripId === tr.id && r.status === 'Confirmed').length, 0);
          const offeredTrips = trips.filter((tr) => tr.routeId === rt.id && !['Cancelled', 'Arrived', 'Departed'].includes(tr.status)).length;

          return (
            <div className="card" key={rt.id}>
              <div className="card-title">
                <span className="card-title-inner">
                  <TrendingUp size={16} color="var(--brand-blue)" aria-hidden="true" />
                  {rt.originName} → {rt.destName}
                </span>
                <span className="pill pill-gray tabular">{rt.officialFare} ETB</span>
              </div>
              <p style={{ margin: '0 0 10px', fontSize: 12.5, color: 'var(--ink-muted)' }}>
                Distance: {rt.distanceKm} km · Active upcoming trips: <strong>{offeredTrips}</strong>
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                <span className="pill pill-blue tabular">Booked Seats: {activeBookings}</span>
                <span className="pill pill-gold tabular">Outbound Requests: {outReqs}</span>
                <span className="pill pill-green tabular">Return Demand: {retReqs}</span>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setRouteId(rt.id);
                    setStationId(rt.originStationId);
                    onNavigate('announceTrip');
                  }}
                >
                  <CalendarPlus size={13} aria-hidden="true" /> Offer Trip on This Route
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
