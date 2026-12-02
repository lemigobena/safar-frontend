import React, { useState } from 'react';
import { Bell, CalendarPlus, Info } from 'lucide-react';
import { useSafar } from '../context/SafarContext';
import { TRANSLATIONS } from '../data/i18n';

export const DriverPages: React.FC<{ activeTab: string }> = ({ activeTab }) => {
  const {
    language,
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

  const [selectedDriverId, setSelectedDriverId] = useState(drivers[0]?.id ?? 'DRV-01');
  const [routeId, setRouteId] = useState(routes[0]?.id ?? 'RT-01');
  const [stationId, setStationId] = useState(stations[0]?.id ?? 'ST-01');
  const [plannedDep, setPlannedDep] = useState('16:00');
  const [delayNote] = useState('Delayed 20 mins due to traffic');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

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
        plannedDeparture: plannedDep,
      });
      setFeedback(res);
    };

    return (
      <div>
        <div className="page-header">
          <div>
            <h2>{t.nav.announceTrip}</h2>
            <p>{t.common.driverRegNote}</p>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}
        <div className="card">
          <form onSubmit={handleAnnounce}>
            <div className="form-grid">
              <div className="field">
                <label>Registered Driver (Registered by Station Operator)</label>
                <select value={selectedDriverId} onChange={(e) => setSelectedDriverId(e.target.value)}>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} (NID: {d.nationalId})</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Assigned Vehicle</label>
                <input readOnly value={driverVehicle ? `${driverVehicle.plateNo} (${driverVehicle.vehicleType}, ${driverVehicle.seatCapacity} seats)` : 'None'} />
              </div>
              <div className="field">
                <label>Route</label>
                <select value={routeId} onChange={(e) => setRouteId(e.target.value)}>
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>{r.originName} → {r.destName} ({r.officialFare} ETB)</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Departure Station</label>
                <select value={stationId} onChange={(e) => setStationId(e.target.value)}>
                  {stations.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Planned Departure Time</label>
                <input type="time" required value={plannedDep} onChange={(e) => setPlannedDep(e.target.value)} />
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              <button className="btn btn-primary" type="submit"><CalendarPlus size={15} /> Publish Intended Trip</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (activeTab === 'myTrips') {
    const myTrips = trips.filter((tr) => tr.driverId === selectedDriverId);
    const totalEarnings = myTrips.reduce((sum, tr) => {
      const rt = routes.find((r) => r.id === tr.routeId);
      const count = reservations.filter((r) => r.tripId === tr.id && r.status === 'Confirmed').length;
      return sum + count * (rt?.officialFare ?? 0);
    }, 0);

    return (
      <div>
        <div className="page-header">
          <div>
            <h2>{t.nav.myTrips}</h2>
            <p>View booked passenger manifest, trip history, recorded earnings, and report delays/cancellations.</p>
          </div>
          <div className="pill pill-green" style={{ fontSize: 13, padding: '6px 12px' }}>
            Recorded Earnings: <b>{totalEarnings} ETB</b>
          </div>
        </div>
        <div className="card">
          <div className="field" style={{ maxWidth: 320, marginBottom: 14 }}>
            <label>Active Driver Profile</label>
            <select value={selectedDriverId} onChange={(e) => setSelectedDriverId(e.target.value)}>
              {drivers.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.nationalId})</option>)}
            </select>
          </div>
          <div className="table-wrap">
            <table className="erp-table">
              <thead><tr><th>Trip</th><th>Route</th><th>Dep.</th><th>Booked Seats</th><th>Status</th><th>Report Change</th></tr></thead>
              <tbody>
                {myTrips.map((tr) => {
                  const rt = routes.find((r) => r.id === tr.routeId);
                  const booked = reservations.filter((r) => r.tripId === tr.id && r.status === 'Confirmed');
                  return (
                    <tr key={tr.id}>
                      <td><b>{tr.id}</b></td>
                      <td>{rt?.originName} → {rt?.destName}</td>
                      <td>{tr.plannedDeparture}</td>
                      <td>{booked.length} ({booked.map((b) => `S${b.seatNo}`).join(', ') || 'None'})</td>
                      <td><span className="pill pill-blue">{tr.status}</span></td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => reportDelayOrCancel(tr.id, 'Delayed', delayNote)}>
                          <Bell size={13} /> Report Delay
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => reportDelayOrCancel(tr.id, 'Cancelled', 'Trip cancelled by driver')}>
                          Cancel Trip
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

  // Default: Demand View (Outbound & Return)
  return (
    <div>
      <div className="page-header">
        <div>
          <h2>{t.nav.demandView}</h2>
          <p>Aggregated passenger reservations and trip requests by route and direction.</p>
        </div>
      </div>
      <div className="alert alert-info">
        <Info size={16} /> {t.common.driverIndepNote}
      </div>
      <div className="grid-2">
        {routes.map((rt) => {
          const outReqs = tripRequests.filter((rq) => rq.routeId === rt.id && rq.direction === 'Outbound').reduce((s, r) => s + r.seatCount, 0);
          const retReqs = tripRequests.filter((rq) => rq.routeId === rt.id && rq.direction === 'Return').reduce((s, r) => s + r.seatCount, 0);
          const activeBookings = trips
            .filter((tr) => tr.routeId === rt.id)
            .reduce((s, tr) => s + reservations.filter((r) => r.tripId === tr.id && r.status === 'Confirmed').length, 0);
          return (
            <div className="card" key={rt.id}>
              <h3 className="card-title">{rt.originName} → {rt.destName}</h3>
              <p><b>Official Fare:</b> {rt.officialFare} ETB · <b>Distance:</b> {rt.distanceKm} km</p>
              <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                <span className="pill pill-blue">Booked Seats: {activeBookings}</span>
                <span className="pill pill-amber">Outbound Requests: {outReqs}</span>
                <span className="pill pill-green">Return-Direction Requests: {retReqs}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
