import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Edit3,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useSafar } from '../context/useSafar';
import { TRANSLATIONS } from '../data/i18n';
import type { ReportType } from '../types/safar';
import { PaymentStatusBadge, TripStatusBadge } from './StatusBadge';

const parseMinutesDiff = (start?: string, end?: string): number | null => {
  if (!start || !end) return null;
  const a = new Date(start.replace(' ', 'T'));
  const b = new Date(end.replace(' ', 'T'));
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
  const diff = (b.getTime() - a.getTime()) / 60000;
  return diff >= 0 ? diff : null;
};

export const MinistryAndAdminPages: React.FC<{ activeTab: string }> = ({ activeTab }) => {
  const {
    language,
    stations,
    routes,
    trips,
    drivers,
    vehicles,
    reservations,
    tripRequests,
    auditLogs,
    accounts,
    lastBackupAt,
    triggerBackup,
    resetDemoData,
    registerAccount,
    toggleAccountStatus,
    addStation,
    toggleStationStatus,
    addRoute,
    updateRouteFare,
    deleteRoute,
  } = useSafar();
  const t = TRANSLATIONS[language];

  const [reportType, setReportType] = useState<ReportType>('STATION');
  const [reportStationFilter, setReportStationFilter] = useState('ALL');
  const [auditFilterEntity, setAuditFilterEntity] = useState('ALL');
  const [auditSearch, setAuditSearch] = useState('');

  const [opForm, setOpForm] = useState({
    name: '',
    email: '',
    phone: '',
    stationId: stations[0]?.id ?? 'ST-01',
    role: 'STATION_OPERATOR' as 'STATION_OPERATOR' | 'STATION_ADMIN' | 'MINISTRY_OFFICER',
  });
  const [newRoute, setNewRoute] = useState({
    originStationId: stations[0]?.id ?? 'ST-01',
    destStationId: stations[2]?.id ?? 'ST-03',
    stops: 'Akaki, Bishoftu, Mojo',
    officialFare: 200,
    distanceKm: 100,
  });
  const [newStation, setNewStation] = useState({ name: '', code: '', city: '', region: '' });
  const [editingFareRouteId, setEditingFareRouteId] = useState<string | null>(null);
  const [editingFareValue, setEditingFareValue] = useState<number>(180);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const getStation = (id: string) => stations.find((s) => s.id === id);
  const getDriver = (id: string) => drivers.find((d) => d.id === id);
  const getVehicle = (id: string) => vehicles.find((v) => v.id === id);

  // SYSTEM ADMIN TAB: ACCOUNTS & SYSTEM HEALTH
  if (activeTab === 'operators') {
    const handleAddOp = (e: React.FormEvent) => {
      e.preventDefault();
      const res = registerAccount(opForm);
      setFeedback(res);
      if (res.ok) setOpForm({ ...opForm, name: '', email: '', phone: '' });
    };

    const handleDownloadJsonBackup = () => {
      const payload = JSON.stringify({ stations, routes, accounts, drivers, vehicles, trips, reservations, auditLogs }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `safar-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    };

    const staffAccounts = accounts.filter((a) => a.role !== 'PASSENGER' && a.role !== 'DRIVER');

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.operators}</h1>
            <p>Provision Station Operators, Station Administrators &amp; Ministry Officers, and monitor system health (FR-17).</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleDownloadJsonBackup}>
              <Download size={14} aria-hidden="true" /> Export JSON Snapshot
            </button>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => {
                resetDemoData();
                setFeedback({ ok: true, msg: 'All prototype records reset to initial Group 15 seed state.' });
              }}
            >
              <RotateCcw size={14} aria-hidden="true" /> {t.common.resetDemo}
            </button>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

        <div className="kpi-grid">
          <div className="kpi-card success"><div className="kpi-card-top"><span className="kpi-label">API &amp; PostgreSQL Uptime</span><span className="kpi-dot" /></div><div className="kpi-value">99.5%</div><div className="kpi-sub">NFR target met</div></div>
          <div className="kpi-card"><div className="kpi-card-top"><span className="kpi-label">Last Snapshot</span><span className="kpi-dot" /></div><div className="kpi-value" style={{ fontSize: 16 }}>{lastBackupAt}</div><div className="kpi-sub">{auditLogs.length} audit entries</div></div>
          <div className="kpi-card gold"><div className="kpi-card-top"><span className="kpi-label">Simulated Gateways</span><span className="kpi-dot" /></div><div className="kpi-value" style={{ fontSize: 16 }}>Telebirr · *842# OK</div><div className="kpi-sub">Adapter interfaces healthy</div></div>
          <div className="kpi-card"><div className="kpi-card-top"><span className="kpi-label">Total Records</span><span className="kpi-dot" /></div><div className="kpi-value">{trips.length + reservations.length + drivers.length}</div><div className="kpi-sub">{accounts.length} user accounts</div></div>
        </div>

        <div className="card">
          <div className="card-title">
            <span className="card-title-inner"><UserCheck size={16} color="var(--brand-blue)" aria-hidden="true" /> Register Staff Account</span>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => { triggerBackup(); setFeedback({ ok: true, msg: 'Manual PostgreSQL snapshot logged to Audit_Logs.' }); }}>
              <Database size={13} aria-hidden="true" /> Run Snapshot Now
            </button>
          </div>
          <form onSubmit={handleAddOp}>
            <div className="form-grid">
              <div className="field"><label htmlFor="acc-name">Full Name *</label><input id="acc-name" required value={opForm.name} onChange={(e) => setOpForm({ ...opForm, name: e.target.value })} /></div>
              <div className="field"><label htmlFor="acc-email">Official Email *</label><input id="acc-email" type="email" required value={opForm.email} onChange={(e) => setOpForm({ ...opForm, email: e.target.value })} /></div>
              <div className="field"><label htmlFor="acc-phone">Phone (+251...) *</label><input id="acc-phone" required placeholder="+2519..." value={opForm.phone} onChange={(e) => setOpForm({ ...opForm, phone: e.target.value })} /></div>
              <div className="field">
                <label htmlFor="acc-station">Assigned Terminal</label>
                <select id="acc-station" value={opForm.stationId} onChange={(e) => setOpForm({ ...opForm, stationId: e.target.value })}>
                  {stations.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="acc-role">Role</label>
                <select id="acc-role" value={opForm.role} onChange={(e) => setOpForm({ ...opForm, role: e.target.value as 'STATION_OPERATOR' | 'STATION_ADMIN' | 'MINISTRY_OFFICER' })}>
                  <option value="STATION_OPERATOR">Station Operator</option>
                  <option value="STATION_ADMIN">Station Administrator</option>
                  <option value="MINISTRY_OFFICER">Ministry Officer</option>
                </select>
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              <button className="btn btn-primary" type="submit">Register Staff Account</button>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-title">Provisioned Staff &amp; Regulatory Accounts ({staffAccounts.length})</div>
          <div className="table-region" tabIndex={0} role="region" aria-label="Provisioned staff accounts">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Name &amp; Contact</th>
                  <th scope="col">Role</th>
                  <th scope="col">Terminal</th>
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {staffAccounts.map((op) => (
                  <tr key={op.id}>
                    <td><strong>{op.id}</strong></td>
                    <td>
                      {op.name}
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{op.email} · {op.phone}</div>
                    </td>
                    <td><span className="pill pill-blue">{t.roles[op.role]}</span></td>
                    <td>{getStation(op.stationId ?? '')?.name ?? 'Central MoTL'}</td>
                    <td><span className={`pill ${op.status === 'Active' ? 'pill-green' : 'pill-red'}`}>{op.status}</span></td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setFeedback(toggleAccountStatus(op.id))}
                      >
                        {op.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // IMMUTABLE AUDIT TRAIL TAB
  if (activeTab === 'auditTrail') {
    const filteredLogs = auditLogs.filter((l) => {
      if (auditFilterEntity !== 'ALL' && l.entityType !== auditFilterEntity) return false;
      if (!auditSearch.trim()) return true;
      const q = auditSearch.toLowerCase();
      return (
        l.id.toLowerCase().includes(q) ||
        l.entityId.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.newValue.toLowerCase().includes(q) ||
        l.actorName.toLowerCase().includes(q)
      );
    });

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.auditTrail}</h1>
            <p>Append-only chronological history of every creation, departure clearance, payment, flag, and correction (FR-13).</p>
          </div>
        </div>
        <div className="alert alert-warn">
          <ShieldAlert size={16} aria-hidden="true" style={{ marginTop: 2, flexShrink: 0 }} />
          <span>Immutable Audit_Logs: UPDATE and DELETE operations are strictly prohibited across all roles.</span>
        </div>

        <search className="card" style={{ padding: '12px 16px' }}>
          <div className="form-grid" style={{ alignItems: 'end' }}>
            <div className="field">
              <label htmlFor="audit-entity">Entity Type</label>
              <select id="audit-entity" value={auditFilterEntity} onChange={(e) => setAuditFilterEntity(e.target.value)}>
                <option value="ALL">All Entities</option>
                {(['Trip', 'Driver', 'Reservation', 'Payment', 'Route', 'Station', 'Account', 'System'] as const).map((et) => (
                  <option key={et} value={et}>{et}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="audit-search"><Search size={12} aria-hidden="true" /> Search Actor, Trip ID, or Action</label>
              <input id="audit-search" type="search" placeholder="e.g. TRP-099, Bekalu, Approved..." value={auditSearch} onChange={(e) => setAuditSearch(e.target.value)} />
            </div>
          </div>
        </search>

        <div className="card">
          <div className="card-title">Audit Entries ({filteredLogs.length})</div>
          <div className="table-region" tabIndex={0} role="region" aria-label="Immutable audit trail">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Log ID</th>
                  <th scope="col">Timestamp</th>
                  <th scope="col">Entity</th>
                  <th scope="col">Action</th>
                  <th scope="col">Previous</th>
                  <th scope="col">New Value</th>
                  <th scope="col">Actor &amp; Channel</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((l) => (
                  <tr key={l.id}>
                    <td><code className="mono">{l.id}</code></td>
                    <td className="tabular">{l.timestamp}</td>
                    <td><strong>{l.entityType}</strong> ({l.entityId})</td>
                    <td>{l.action}</td>
                    <td style={{ color: 'var(--ink-muted)' }}>{l.oldValue}</td>
                    <td>{l.newValue}</td>
                    <td>
                      {l.actorName} <span className="pill pill-gray">{l.channel}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // MINISTRY REFERENCE DATA TAB
  if (activeTab === 'referenceData') {
    const handleAddRoute = (e: React.FormEvent) => {
      e.preventDefault();
      const orig = getStation(newRoute.originStationId);
      const dest = getStation(newRoute.destStationId);
      if (!orig || !dest) return;
      const res = addRoute({
        originStationId: orig.id,
        destStationId: dest.id,
        originName: `${orig.city} (${orig.code})`,
        destName: dest.city,
        stops: newRoute.stops.split(',').map((s) => s.trim()).filter(Boolean),
        officialFare: newRoute.officialFare,
        distanceKm: newRoute.distanceKm,
      });
      setFeedback(res);
    };

    const handleAddStation = (e: React.FormEvent) => {
      e.preventDefault();
      const res = addStation(newStation);
      setFeedback(res);
      if (res.ok) setNewStation({ name: '', code: '', city: '', region: '' });
    };

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.referenceData}</h1>
            <p>Manage official MoTL stations, routes, and regulated fares (no dynamic or surge pricing).</p>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}

        <div className="grid-2">
          <div className="card">
            <div className="card-title">Add Official Route &amp; Fare</div>
            <form onSubmit={handleAddRoute}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="rt-orig">Origin Station *</label>
                  <select id="rt-orig" value={newRoute.originStationId} onChange={(e) => setNewRoute({ ...newRoute, originStationId: e.target.value })}>
                    {stations.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.city})</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="rt-dest">Destination Station *</label>
                  <select id="rt-dest" value={newRoute.destStationId} onChange={(e) => setNewRoute({ ...newRoute, destStationId: e.target.value })}>
                    {stations.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.city})</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="rt-stops">Intermediate Stops</label>
                  <input id="rt-stops" value={newRoute.stops} onChange={(e) => setNewRoute({ ...newRoute, stops: e.target.value })} placeholder="Akaki, Mojo" />
                </div>
                <div className="field">
                  <label htmlFor="rt-fare">Official Fare (ETB) *</label>
                  <input id="rt-fare" type="number" min={10} required value={newRoute.officialFare} onChange={(e) => setNewRoute({ ...newRoute, officialFare: Number(e.target.value) })} />
                </div>
                <div className="field">
                  <label htmlFor="rt-km">Distance (km) *</label>
                  <input id="rt-km" type="number" min={5} required value={newRoute.distanceKm} onChange={(e) => setNewRoute({ ...newRoute, distanceKm: Number(e.target.value) })} />
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <button className="btn btn-primary" type="submit"><PlusCircle size={14} aria-hidden="true" /> Add Official Route</button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-title">Add Regulated Terminal</div>
            <form onSubmit={handleAddStation}>
              <div className="form-grid">
                <div className="field"><label htmlFor="st-name">Terminal Name *</label><input id="st-name" required value={newStation.name} onChange={(e) => setNewStation({ ...newStation, name: e.target.value })} /></div>
                <div className="field"><label htmlFor="st-code">Code *</label><input id="st-code" required placeholder="e.g. BDR-CT" value={newStation.code} onChange={(e) => setNewStation({ ...newStation, code: e.target.value })} /></div>
                <div className="field"><label htmlFor="st-city">City *</label><input id="st-city" required value={newStation.city} onChange={(e) => setNewStation({ ...newStation, city: e.target.value })} /></div>
                <div className="field"><label htmlFor="st-reg">Region *</label><input id="st-reg" required value={newStation.region} onChange={(e) => setNewStation({ ...newStation, region: e.target.value })} /></div>
              </div>
              <div style={{ marginTop: 14 }}>
                <button className="btn btn-primary" type="submit"><PlusCircle size={14} aria-hidden="true" /> Add Station</button>
              </div>
            </form>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Official Routes &amp; Fares ({routes.length})</div>
          <div className="table-region" tabIndex={0} role="region" aria-label="Official routes">
            <table className="erp-table">
              <thead>
                <tr><th scope="col">ID</th><th scope="col">Origin → Destination</th><th scope="col">Stops</th><th scope="col">Official Fare</th><th scope="col">Distance</th><th scope="col">Actions</th></tr>
              </thead>
              <tbody>
                {routes.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.id}</strong></td>
                    <td>{r.originName} → {r.destName}</td>
                    <td>{r.stops.join(', ')}</td>
                    <td className="tabular">
                      {editingFareRouteId === r.id ? (
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <input
                            type="number"
                            min={10}
                            aria-label="New fare amount"
                            style={{ width: 80, minHeight: 28, padding: '2px 6px' }}
                            value={editingFareValue}
                            onChange={(e) => setEditingFareValue(Number(e.target.value))}
                          />
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              setFeedback(updateRouteFare(r.id, editingFareValue));
                              setEditingFareRouteId(null);
                            }}
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <strong>{r.officialFare} ETB</strong>
                      )}
                    </td>
                    <td className="tabular">{r.distanceKm} km</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setEditingFareRouteId(r.id);
                            setEditingFareValue(r.officialFare);
                          }}
                        >
                          <Edit3 size={12} aria-hidden="true" /> Edit Fare
                        </button>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setFeedback(deleteRoute(r.id))}>
                          <Trash2 size={12} aria-hidden="true" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Registered Terminals ({stations.length})</div>
          <div className="table-region" tabIndex={0} role="region" aria-label="Registered stations">
            <table className="erp-table">
              <thead><tr><th scope="col">Code</th><th scope="col">Terminal</th><th scope="col">City / Region</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead>
              <tbody>
                {stations.map((s) => (
                  <tr key={s.id}>
                    <td><code className="mono">{s.code}</code></td>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.city}, {s.region}</td>
                    <td><span className={`pill ${s.status === 'Active' ? 'pill-green' : 'pill-red'}`}>{s.status}</span></td>
                    <td>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleStationStatus(s.id)}>
                        {s.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // DEFAULT TAB: ALL 7 COMPUTED MINISTRY ANALYTICAL REPORTS (FR-16)
  const scopedTrips = trips.filter((tr) => reportStationFilter === 'ALL' || tr.stationId === reportStationFilter);
  const totalRevenue = reservations.filter((r) => r.paymentStatus === 'Paid').reduce((s, r) => s + r.amount, 0);
  const totalRefunded = reservations.filter((r) => r.paymentStatus === 'Refunded').reduce((s, r) => s + r.amount, 0);
  const totalRefundPending = reservations.filter((r) => r.paymentStatus === 'Refund Pending').reduce((s, r) => s + r.amount, 0);

  const stationSummaryRows = stations.map((st) => {
    const stTrips = scopedTrips.filter((tr) => tr.stationId === st.id);
    const approved = stTrips.filter((tr) => tr.status === 'Approved' || tr.status === 'Arrived').length;
    const rejected = stTrips.filter((tr) => tr.status === 'Rejected').length;
    const flagged = stTrips.filter((tr) => tr.isFlagged || tr.correctionNote).length;
    const pending = stTrips.filter((tr) => tr.status === 'Announced' || tr.status === 'Boarding' || tr.status === 'Delayed').length;
    const compliancePct = stTrips.length > 0 ? Math.round(((stTrips.length - stTrips.filter((x) => x.isFlagged).length) / stTrips.length) * 100) : 100;
    return { station: st, total: stTrips.length, approved, pending, rejected, flagged, compliancePct };
  });

  const routeOccupancyRows = routes.map((rt) => {
    const rtTrips = scopedTrips.filter((tr) => tr.routeId === rt.id && tr.status !== 'Cancelled');
    const offeredSeats = rtTrips.reduce((s, tr) => s + (getVehicle(tr.vehicleId)?.seatCapacity ?? 0), 0);
    const bookedSeats = rtTrips.reduce(
      (s, tr) => s + reservations.filter((r) => r.tripId === tr.id && r.status === 'Confirmed').length,
      0
    );
    const occPct = offeredSeats > 0 ? Math.round((bookedSeats / offeredSeats) * 100) : 0;
    const rev = rtTrips.reduce(
      (s, tr) => s + reservations.filter((r) => r.tripId === tr.id && r.paymentStatus === 'Paid').reduce((a, b) => a + b.amount, 0),
      0
    );
    return { route: rt, tripsCount: rtTrips.length, offeredSeats, bookedSeats, occPct, rev };
  });

  const timingRows = stations.map((st) => {
    const diffs = scopedTrips
      .filter((tr) => tr.stationId === st.id)
      .map((tr) => parseMinutesDiff(tr.boardingStartedAt, tr.approvedAt))
      .filter((n): n is number => n !== null);
    const avgMin = diffs.length > 0 ? (diffs.reduce((a, b) => a + b, 0) / diffs.length).toFixed(1) : null;
    const savedPct = avgMin ? Math.round(((14.0 - Number(avgMin)) / 14.0) * 100) : null;
    return { station: st, sampleCount: diffs.length, avgMin, savedPct };
  });

  const unapprovedRows = scopedTrips.filter((tr) => tr.isFlagged || tr.correctionNote);
  const correctionLogs = auditLogs.filter(
    (l) =>
      l.action.toLowerCase().includes('correction') ||
      l.action.toLowerCase().includes('flag') ||
      l.action.toLowerCase().includes('reject') ||
      l.action.toLowerCase().includes('fare')
  );

  const exportCsv = () => {
    let headers: string[] = [];
    let bodyRows: (string | number)[][] = [];

    if (reportType === 'STATION') {
      headers = ['Station', 'Total Trips', 'Approved/Arrived', 'Pending', 'Rejected', 'Flagged/Corrected', 'Compliance %'];
      bodyRows = stationSummaryRows.map((r) => [r.station.name, r.total, r.approved, r.pending, r.rejected, r.flagged, `${r.compliancePct}%`]);
    } else if (reportType === 'ROUTE') {
      headers = ['Route', 'Trips', 'Offered Seats', 'Booked Seats', 'Occupancy %', 'Fare Collected (ETB)'];
      bodyRows = routeOccupancyRows.map((r) => [`${r.route.originName} -> ${r.route.destName}`, r.tripsCount, r.offeredSeats, r.bookedSeats, `${r.occPct}%`, r.rev]);
    } else if (reportType === 'UNAPPROVED') {
      headers = ['Trip ID', 'Station', 'Plate', 'Driver NID', 'Status', 'Flag Reason', 'Correction Note'];
      bodyRows = unapprovedRows.map((tr) => [
        tr.id,
        getStation(tr.stationId)?.name ?? tr.stationId,
        getVehicle(tr.vehicleId)?.plateNo ?? '',
        getDriver(tr.driverId)?.nationalId ?? '',
        tr.isFlagged ? 'ACTIVE FLAG' : 'RESOLVED',
        tr.flagReason ?? '',
        tr.correctionNote ?? '',
      ]);
    } else if (reportType === 'DEMAND') {
      headers = ['Route', 'Active Trips', 'Offered Seats', 'Booked Seats', 'Outbound Requests', 'Return Requests'];
      bodyRows = routeOccupancyRows.map((r) => [
        `${r.route.originName} -> ${r.route.destName}`,
        r.tripsCount,
        r.offeredSeats,
        r.bookedSeats,
        tripRequests.filter((rq) => rq.routeId === r.route.id && rq.direction === 'Outbound').reduce((s, x) => s + x.seatCount, 0),
        tripRequests.filter((rq) => rq.routeId === r.route.id && rq.direction === 'Return').reduce((s, x) => s + x.seatCount, 0),
      ]);
    } else if (reportType === 'TIMING') {
      headers = ['Station', 'Measured Approvals', 'Paper Baseline (min)', 'Safar Avg (min)', 'Time Saved'];
      bodyRows = timingRows.map((r) => [r.station.name, r.sampleCount, '14.0', r.avgMin ?? 'N/A', r.savedPct !== null ? `${r.savedPct}%` : 'N/A']);
    } else if (reportType === 'PAYMENTS') {
      headers = ['Booking Code', 'Trip', 'Channel', 'Method', 'Amount (ETB)', 'Payment Status', 'Ref'];
      bodyRows = reservations.map((r) => [r.bookingCode, r.tripId, r.channel, r.paymentMethod, r.amount, r.paymentStatus, r.providerRef ?? '']);
    } else {
      headers = ['Log ID', 'Entity', 'Action', 'Details', 'Actor', 'Timestamp'];
      bodyRows = correctionLogs.map((l) => [l.id, `${l.entityType}:${l.entityId}`, l.action, l.newValue, l.actorName, l.timestamp]);
    }

    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [headers.map(esc).join(','), ...bodyRows.map((row) => row.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `safar-motl-${reportType.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{t.nav.reports}</h1>
          <p>All 7 MoTL operational, compliance, demand, and financial reports computed directly from Digital Departure Records.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={() => window.print()}>{t.common.printPdf}</button>
          <button type="button" className="btn btn-primary" onClick={exportCsv}>
            <Download size={15} aria-hidden="true" /> {t.common.exportCsv}
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card success"><div className="kpi-card-top"><span className="kpi-label">Cleared Departures</span><span className="kpi-dot" /></div><div className="kpi-value">{scopedTrips.filter((tr) => tr.status === 'Approved' || tr.status === 'Arrived').length}</div></div>
        <div className="kpi-card danger"><div className="kpi-card-top"><span className="kpi-label">Active Unapproved Flags</span><span className="kpi-dot" /></div><div className="kpi-value">{scopedTrips.filter((tr) => tr.isFlagged).length}</div></div>
        <div className="kpi-card"><div className="kpi-card-top"><span className="kpi-label">Fares Collected</span><span className="kpi-dot" /></div><div className="kpi-value">{totalRevenue} ETB</div></div>
        <div className="kpi-card gold"><div className="kpi-card-top"><span className="kpi-label">Refunds (Pending / Done)</span><span className="kpi-dot" /></div><div className="kpi-value" style={{ fontSize: 18 }}>{totalRefundPending} / {totalRefunded} ETB</div></div>
      </div>

      <div className="card" style={{ padding: '12px 16px' }}>
        <div className="form-grid" style={{ alignItems: 'end' }}>
          <div className="field">
            <label htmlFor="mot-report-type">Select Ministry Report (FR-16)</label>
            <select id="mot-report-type" value={reportType} onChange={(e) => setReportType(e.target.value as ReportType)}>
              <option value="STATION">1. Departures by Station &amp; Period</option>
              <option value="ROUTE">2. Departures &amp; Occupancy by Route</option>
              <option value="UNAPPROVED">3. Unapproved (Flagged) Departures</option>
              <option value="DEMAND">4. Demand vs. Supply by Route &amp; Direction</option>
              <option value="TIMING">5. Approval Processing Time vs. Baseline</option>
              <option value="PAYMENTS">6. Payments &amp; Refunds Summary</option>
              <option value="CORRECTIONS">7. Record Corrections &amp; Audit History</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="mot-station-filter">Terminal Scope</label>
            <select id="mot-station-filter" value={reportStationFilter} onChange={(e) => setReportStationFilter(e.target.value)}>
              <option value="ALL">{t.common.allStations}</option>
              {stations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Report Output — {reportType}</div>
        <div className="table-region" tabIndex={0} role="region" aria-label="Ministry report output">
          {reportType === 'STATION' && (
            <table className="erp-table">
              <thead><tr><th scope="col">Terminal</th><th scope="col">Total Trips</th><th scope="col">Approved/Arrived</th><th scope="col">Pending</th><th scope="col">Rejected</th><th scope="col">Flagged/Corr.</th><th scope="col">Compliance</th></tr></thead>
              <tbody>
                {stationSummaryRows.map((r) => (
                  <tr key={r.station.id}>
                    <td><strong>{r.station.name}</strong> <span style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>({r.station.code})</span></td>
                    <td className="tabular">{r.total}</td>
                    <td className="tabular">{r.approved}</td>
                    <td className="tabular">{r.pending}</td>
                    <td className="tabular">{r.rejected}</td>
                    <td className="tabular">{r.flagged}</td>
                    <td><span className={`pill ${r.compliancePct === 100 ? 'pill-green' : 'pill-gold'}`}>{r.compliancePct}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'ROUTE' && (
            <table className="erp-table">
              <thead><tr><th scope="col">Route</th><th scope="col">Trips</th><th scope="col">Offered Seats</th><th scope="col">Booked Seats</th><th scope="col">Avg Occupancy</th><th scope="col">Collected</th></tr></thead>
              <tbody>
                {routeOccupancyRows.map((r) => (
                  <tr key={r.route.id}>
                    <td><strong>{r.route.originName} → {r.route.destName}</strong></td>
                    <td className="tabular">{r.tripsCount}</td>
                    <td className="tabular">{r.offeredSeats}</td>
                    <td className="tabular">{r.bookedSeats}</td>
                    <td className="tabular"><strong>{r.occPct}%</strong></td>
                    <td className="tabular">{r.rev} ETB</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'UNAPPROVED' && (
            <table className="erp-table">
              <thead><tr><th scope="col">Trip</th><th scope="col">Station</th><th scope="col">Driver &amp; Plate</th><th scope="col">State</th><th scope="col">Flag Reason &amp; Resolution</th></tr></thead>
              <tbody>
                {unapprovedRows.map((tr) => {
                  const dr = getDriver(tr.driverId);
                  const vh = getVehicle(tr.vehicleId);
                  return (
                    <tr key={tr.id}>
                      <td><strong>{tr.id}</strong><div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{tr.plannedDeparture}</div></td>
                      <td>{getStation(tr.stationId)?.name}</td>
                      <td>{dr?.name} (<code className="mono">{dr?.nationalId}</code>)<div style={{ fontSize: 11.5 }}>{vh?.plateNo}</div></td>
                      <td><TripStatusBadge status={tr.status} isFlagged={tr.isFlagged} wasCorrected={Boolean(tr.correctionNote)} /></td>
                      <td>
                        <div>{tr.flagReason}</div>
                        {tr.correctionNote && (
                          <div style={{ fontSize: 12, color: 'var(--success-ink)', marginTop: 3 }}>
                            <CheckCircle2 size={12} aria-hidden="true" style={{ verticalAlign: 'middle' }} /> Resolved ({tr.resolvedBy}): {tr.correctionNote}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {reportType === 'DEMAND' && (
            <table className="erp-table">
              <thead><tr><th scope="col">Route</th><th scope="col">Active Trips</th><th scope="col">Offered Seats</th><th scope="col">Booked</th><th scope="col">Outbound Requests</th><th scope="col">Return Requests</th></tr></thead>
              <tbody>
                {routeOccupancyRows.map((r) => {
                  const outReq = tripRequests.filter((rq) => rq.routeId === r.route.id && rq.direction === 'Outbound').reduce((s, x) => s + x.seatCount, 0);
                  const retReq = tripRequests.filter((rq) => rq.routeId === r.route.id && rq.direction === 'Return').reduce((s, x) => s + x.seatCount, 0);
                  return (
                    <tr key={r.route.id}>
                      <td><strong>{r.route.originName} → {r.route.destName}</strong></td>
                      <td className="tabular">{r.tripsCount}</td>
                      <td className="tabular">{r.offeredSeats}</td>
                      <td className="tabular">{r.bookedSeats}</td>
                      <td className="tabular">{outReq} seats</td>
                      <td className="tabular"><span className="pill pill-blue">{retReq} seats</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {reportType === 'TIMING' && (
            <table className="erp-table">
              <thead><tr><th scope="col">Terminal</th><th scope="col">Timed Samples</th><th scope="col">Paper Baseline (Wks 2–4)</th><th scope="col">Safar Computed Avg</th><th scope="col">Time Saved</th></tr></thead>
              <tbody>
                {timingRows.map((r) => (
                  <tr key={r.station.id}>
                    <td><strong>{r.station.name}</strong></td>
                    <td className="tabular">{r.sampleCount}</td>
                    <td className="tabular">14.0 min / departure</td>
                    <td className="tabular"><strong>{r.avgMin ? `${r.avgMin} min / departure` : 'No approved timing yet'}</strong></td>
                    <td>{r.savedPct !== null ? <span className="pill pill-green">-{r.savedPct}%</span> : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'PAYMENTS' && (
            <table className="erp-table">
              <thead><tr><th scope="col">Code</th><th scope="col">Trip</th><th scope="col">Channel</th><th scope="col">Method</th><th scope="col">Ref</th><th scope="col">Amount</th><th scope="col">Status</th></tr></thead>
              <tbody>
                {reservations.map((r) => (
                  <tr key={r.id}>
                    <td><strong className="mono">{r.bookingCode}</strong></td>
                    <td>{r.tripId}</td>
                    <td><span className="pill pill-gray">{r.channel}</span></td>
                    <td>{r.paymentMethod}</td>
                    <td><code className="mono">{r.providerRef ?? '—'}</code></td>
                    <td className="tabular">{r.amount} ETB</td>
                    <td><PaymentStatusBadge status={r.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'CORRECTIONS' && (
            <table className="erp-table">
              <thead><tr><th scope="col">Log ID</th><th scope="col">Entity</th><th scope="col">Action</th><th scope="col">Details</th><th scope="col">Actor</th><th scope="col">Timestamp</th></tr></thead>
              <tbody>
                {correctionLogs.map((l) => (
                  <tr key={l.id}>
                    <td><code className="mono">{l.id}</code></td>
                    <td>{l.entityType} ({l.entityId})</td>
                    <td>{l.action}</td>
                    <td>{l.newValue}</td>
                    <td>{l.actorName}</td>
                    <td className="tabular">{l.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
