import React, { useState } from 'react';
import { CreditCard, MapPin, Search, Send } from 'lucide-react';
import { useSafar } from '../context/SafarContext';
import { TRANSLATIONS } from '../data/i18n';

export const PassengerPages: React.FC<{ activeTab: string }> = ({ activeTab }) => {
  const {
    language,
    routes,
    trips,
    vehicles,
    reservations,
    tripRequests,
    reserveSeatSelfService,
    cancelReservation,
    submitTripRequest,
  } = useSafar();
  const t = TRANSLATIONS[language];

  const [filterRoute, setFilterRoute] = useState('ALL');
  const [selectedTripId, setSelectedTripId] = useState<string>('');
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [pName, setPName] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [reqForm, setReqForm] = useState({
    routeId: routes[0]?.id ?? 'RT-01',
    passengerName: '',
    passengerPhone: '',
    preferredWindow: '14:00–16:00',
    seatCount: 1,
    direction: 'Outbound' as 'Outbound' | 'Return',
  });

  const getRoute = (id: string) => routes.find((r) => r.id === id);
  const getVehicle = (id: string) => vehicles.find((v) => v.id === id);

  if (activeTab === 'myBookings') {
    return (
      <div>
        <div className="page-header">
          <div>
            <h2>{t.nav.myBookings}</h2>
            <p>View booking codes, trip statuses, and track cancellations/refunds.</p>
          </div>
        </div>
        <div className="card">
          <div className="table-wrap">
            <table className="erp-table">
              <thead>
                <tr><th>Booking Code</th><th>Trip</th><th>Seat</th><th>Channel</th><th>Payment</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {reservations.map((r) => {
                  const tr = trips.find((tp) => tp.id === r.tripId);
                  const rt = tr ? getRoute(tr.routeId) : undefined;
                  return (
                    <tr key={r.id}>
                      <td><b>{r.bookingCode}</b><br /><span style={{ fontSize: 11.5, color: '#64748b' }}>{r.passengerName}</span></td>
                      <td>{r.tripId} ({rt?.originName} → {rt?.destName} · {tr?.plannedDeparture})</td>
                      <td>Seat {r.seatNo}</td>
                      <td><span className="pill pill-gray">{r.channel}</span></td>
                      <td>{r.amount} ETB · <span className={`pill ${r.paymentStatus === 'Paid' ? 'pill-green' : 'pill-amber'}`}>{r.paymentStatus}</span></td>
                      <td><span className={`pill ${r.status === 'Confirmed' ? 'pill-green' : 'pill-red'}`}>{r.status}</span></td>
                      <td>
                        {r.status === 'Confirmed' && (
                          <button className="btn btn-outline btn-sm" onClick={() => cancelReservation(r.id)}>Cancel &amp; Refund</button>
                        )}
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

  if (activeTab === 'requestTrip') {
    const handleReq = (e: React.FormEvent) => {
      e.preventDefault();
      submitTripRequest(reqForm);
      setFeedback({ ok: true, msg: 'Trip request submitted! Drivers on this route can now see your demand.' });
      setReqForm({ ...reqForm, passengerName: '', passengerPhone: '' });
    };

    return (
      <div>
        <div className="page-header">
          <div>
            <h2>{t.nav.requestTrip}</h2>
            <p>Signal unmet travel demand so independent drivers can decide to offer a trip.</p>
          </div>
        </div>
        {feedback && <div className="alert alert-success">{feedback.msg}</div>}
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title">Submit Trip Request</h3>
            <form onSubmit={handleReq}>
              <div className="form-grid">
                <div className="field">
                  <label>Route</label>
                  <select value={reqForm.routeId} onChange={(e) => setReqForm({ ...reqForm, routeId: e.target.value })}>
                    {routes.map((r) => (
                      <option key={r.id} value={r.id}>{r.originName} → {r.destName}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Direction</label>
                  <select value={reqForm.direction} onChange={(e) => setReqForm({ ...reqForm, direction: e.target.value as 'Outbound' | 'Return' })}>
                    <option value="Outbound">Outbound</option>
                    <option value="Return">Return</option>
                  </select>
                </div>
                <div className="field">
                  <label>Preferred Time Window</label>
                  <select value={reqForm.preferredWindow} onChange={(e) => setReqForm({ ...reqForm, preferredWindow: e.target.value })}>
                    <option value="08:00–10:00">08:00–10:00</option>
                    <option value="10:00–12:00">10:00–12:00</option>
                    <option value="14:00–16:00">14:00–16:00</option>
                    <option value="15:00–17:00">15:00–17:00</option>
                  </select>
                </div>
                <div className="field">
                  <label>Seats Needed</label>
                  <input type="number" min={1} max={10} value={reqForm.seatCount} onChange={(e) => setReqForm({ ...reqForm, seatCount: Number(e.target.value) })} />
                </div>
                <div className="field">
                  <label>Your Name *</label>
                  <input required value={reqForm.passengerName} onChange={(e) => setReqForm({ ...reqForm, passengerName: e.target.value })} />
                </div>
                <div className="field">
                  <label>Phone Number *</label>
                  <input required placeholder="+2519..." value={reqForm.passengerPhone} onChange={(e) => setReqForm({ ...reqForm, passengerPhone: e.target.value })} />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <button className="btn btn-primary" type="submit"><Send size={14} /> Submit Demand Request</button>
              </div>
            </form>
          </div>
          <div className="card">
            <h3 className="card-title">Active Demand Requests ({tripRequests.length})</h3>
            <div className="table-wrap">
              <table className="erp-table">
                <thead><tr><th>Route</th><th>Direction</th><th>Window</th><th>Seats</th></tr></thead>
                <tbody>
                  {tripRequests.map((rq) => {
                    const rt = getRoute(rq.routeId);
                    return (
                      <tr key={rq.id}>
                        <td>{rt?.originName} → {rt?.destName}</td>
                        <td><span className={`pill ${rq.direction === 'Return' ? 'pill-green' : 'pill-blue'}`}>{rq.direction}</span></td>
                        <td>{rq.preferredWindow}</td>
                        <td><b>{rq.seatCount}</b></td>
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

  // Default: Search & Reserve Trip
  const visibleTrips = trips.filter(
    (tr) => (filterRoute === 'ALL' || tr.routeId === filterRoute) && tr.status !== 'Cancelled' && tr.status !== 'Departed' && tr.status !== 'Rejected'
  );
  const activeTrip = trips.find((tr) => tr.id === selectedTripId);
  const activeRoute = activeTrip ? getRoute(activeTrip.routeId) : undefined;
  const activeVehicle = activeTrip ? getVehicle(activeTrip.vehicleId) : undefined;
  const takenSeats = new Set(
    reservations.filter((r) => r.tripId === selectedTripId && r.status === 'Confirmed').map((r) => r.seatNo)
  );

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTripId || !selectedSeat) return;
    const res = reserveSeatSelfService({
      tripId: selectedTripId,
      seatNo: selectedSeat,
      passengerName: pName,
      passengerPhone: pPhone,
      boardingPoint: activeRoute?.originName ?? 'Main Terminal',
      channel: 'Web',
    });
    setFeedback(res);
    if (res.ok) {
      setSelectedSeat(null);
      setPName('');
      setPPhone('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>{t.nav.searchTrips}</h2>
          <p>Real-time seat availability, official Ministry fares, and instant digital Mobile Money checkout.</p>
        </div>
      </div>

      <div className="alert alert-info">{t.common.noStationPayNote}</div>
      {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

      <div className="card">
        <div className="form-grid" style={{ alignItems: 'end' }}>
          <div className="field">
            <label><Search size={13} /> Filter by Route</label>
            <select value={filterRoute} onChange={(e) => setFilterRoute(e.target.value)}>
              <option value="ALL">All Intercity Routes</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>{r.originName} → {r.destName} ({r.officialFare} ETB)</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Available Trips ({visibleTrips.length})</h3>
          <div className="table-wrap">
            <table className="erp-table">
              <thead><tr><th>Trip</th><th>Route</th><th>Dep.</th><th>Free Seats</th><th>Fare</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {visibleTrips.map((tr) => {
                  const rt = getRoute(tr.routeId);
                  const vh = getVehicle(tr.vehicleId);
                  const booked = reservations.filter((r) => r.tripId === tr.id && r.status === 'Confirmed').length;
                  const free = (vh?.seatCapacity ?? 14) - booked;
                  return (
                    <tr key={tr.id}>
                      <td><b>{tr.id}</b></td>
                      <td><MapPin size={12} /> {rt?.originName} → {rt?.destName}</td>
                      <td>{tr.plannedDeparture}</td>
                      <td><b>{free}</b> / {vh?.seatCapacity}</td>
                      <td>{rt?.officialFare} ETB</td>
                      <td><span className="pill pill-blue">{tr.status}</span></td>
                      <td>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => { setSelectedTripId(tr.id); setSelectedSeat(null); }}
                        >
                          Select Seat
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
          <h3 className="card-title">
            {activeTrip ? `Reserve Seat on ${activeTrip.id} (${activeRoute?.officialFare} ETB)` : 'Select a Trip to View Seats'}
          </h3>
          {activeTrip ? (
            <form onSubmit={handleBook}>
              <div className="field" style={{ marginBottom: 12 }}>
                <label>Interactive Seat Map (Green = Available, Gray = Taken, Blue = Selected)</label>
                <div className="seat-grid">
                  {Array.from({ length: Math.min(activeVehicle?.seatCapacity ?? 14, 20) }, (_, i) => i + 1).map((sn) => {
                    const isTaken = takenSeats.has(sn);
                    return (
                      <button
                        type="button"
                        key={sn}
                        disabled={isTaken}
                        className={`seat-btn ${isTaken ? 'taken' : selectedSeat === sn ? 'selected' : ''}`}
                        onClick={() => setSelectedSeat(sn)}
                      >
                        {sn}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Passenger Full Name *</label>
                  <input required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Your Name" />
                </div>
                <div className="field">
                  <label>Phone Number *</label>
                  <input required value={pPhone} onChange={(e) => setPPhone(e.target.value)} placeholder="+2519..." />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <button className="btn btn-primary" type="submit" disabled={!selectedSeat}>
                  <CreditCard size={15} /> {t.common.payMobileMoney} ({activeRoute?.officialFare} ETB)
                </button>
              </div>
            </form>
          ) : (
            <p style={{ color: '#64748b' }}>Click "Select Seat" on any trip to lock a seat and pay digitally.</p>
          )}
        </div>
      </div>
    </div>
  );
};
