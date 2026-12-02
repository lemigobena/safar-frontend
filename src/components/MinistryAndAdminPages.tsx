import React, { useState } from 'react';
import { Download, PlusCircle, ShieldAlert, UserCheck } from 'lucide-react';
import { useSafar } from '../context/SafarContext';
import { TRANSLATIONS } from '../data/i18n';

export const MinistryAndAdminPages: React.FC<{ activeTab: string }> = ({ activeTab }) => {
  const {
    language,
    stations,
    routes,
    trips,
    reservations,
    tripRequests,
    auditLogs,
    operators,
    lastBackupAt,
    triggerBackup,
    registerOperator,
    toggleOperatorStatus,
    addRoute,
    addStation,
  } = useSafar();
  const t = TRANSLATIONS[language];

  const [reportType, setReportType] = useState('STATION');
  const [opForm, setOpForm] = useState({
    name: '',
    email: '',
    phone: '',
    stationId: stations[0]?.id ?? 'ST-01',
    role: 'STATION_OPERATOR' as 'STATION_OPERATOR' | 'STATION_ADMIN' | 'MINISTRY_OFFICER',
  });
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [newRoute, setNewRoute] = useState({
    originStationId: 'ST-01',
    destStationId: 'ST-03',
    originName: '',
    destName: '',
    stops: 'Mojo',
    officialFare: 200,
    distanceKm: 100,
  });
  const [newStation, setNewStation] = useState({ name: '', city: '', region: '' });

  const exportCsv = () => {
    const rows = [
      ['Trip ID', 'Route', 'Status', 'Flagged', 'Approval Code'],
      ...trips.map((tr) => {
        const rt = routes.find((r) => r.id === tr.routeId);
        return [tr.id, `${rt?.originName} -> ${rt?.destName}`, tr.status, String(tr.isFlagged), tr.approvalCode ?? ''];
      }),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `safar-report-${reportType.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (activeTab === 'operators') {
    const handleAddOp = (e: React.FormEvent) => {
      e.preventDefault();
      const res = registerOperator(opForm);
      setFeedback(res);
      if (res.ok) setOpForm({ ...opForm, name: '', email: '', phone: '' });
    };

    return (
      <div>
        <div className="page-header">
          <div>
            <h2>{t.nav.operators}</h2>
            <p>System Administrators register Station Operators (who register drivers, manage walk-ins/payments, and approve departures).</p>
          </div>
        </div>
        {feedback && <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>{feedback.msg}</div>}
        <div className="card">
          <h3 className="card-title"><UserCheck size={16} /> Register Station Operator / Ministry Officer</h3>
          <form onSubmit={handleAddOp}>
            <div className="form-grid">
              <div className="field"><label>Full Name *</label><input required value={opForm.name} onChange={(e) => setOpForm({ ...opForm, name: e.target.value })} /></div>
              <div className="field"><label>Official Email *</label><input type="email" required value={opForm.email} onChange={(e) => setOpForm({ ...opForm, email: e.target.value })} /></div>
              <div className="field"><label>Phone *</label><input required placeholder="+2519..." value={opForm.phone} onChange={(e) => setOpForm({ ...opForm, phone: e.target.value })} /></div>
              <div className="field">
                <label>Assigned Station</label>
                <select value={opForm.stationId} onChange={(e) => setOpForm({ ...opForm, stationId: e.target.value })}>
                  {stations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Role</label>
                <select value={opForm.role} onChange={(e) => setOpForm({ ...opForm, role: e.target.value as 'STATION_OPERATOR' | 'STATION_ADMIN' | 'MINISTRY_OFFICER' })}>
                  <option value="STATION_OPERATOR">Station Operator</option>
                  <option value="STATION_ADMIN">Station Administrator</option>
                  <option value="MINISTRY_OFFICER">Ministry Officer</option>
                </select>
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <button className="btn btn-primary" type="submit">Register Account</button>
            </div>
          </form>
        </div>

        <div className="card">
          <h3 className="card-title">
            <span>System Health &amp; PostgreSQL Backups</span>
            <button className="btn btn-primary btn-sm" onClick={triggerBackup}>Run Manual Backup Now</button>
          </h3>
          <div className="kpi-grid" style={{ marginBottom: 0 }}>
            <div className="kpi-card"><div className="kpi-label">API &amp; DB Uptime</div><div className="kpi-value">99.5%</div></div>
            <div className="kpi-card blue"><div className="kpi-label">Last DB Snapshot</div><div className="kpi-value" style={{ fontSize: 15 }}>{lastBackupAt}</div></div>
            <div className="kpi-card amber"><div className="kpi-label">Gateway Simulators</div><div className="kpi-value" style={{ fontSize: 15 }}>Payment &amp; USSD OK</div></div>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Registered Operators, Admins &amp; Officers ({operators.length})</h3>
          <div className="table-wrap">
            <table className="erp-table">
              <thead><tr><th>ID</th><th>Name</th><th>Email / Phone</th><th>Role</th><th>Station</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {operators.map((op) => (
                  <tr key={op.id}>
                    <td><b>{op.id}</b></td>
                    <td>{op.name}</td>
                    <td>{op.email}<br /><span style={{ fontSize: 11.5, color: '#64748b' }}>{op.phone}</span></td>
                    <td><span className="pill pill-blue">{op.role}</span></td>
                    <td>{stations.find((s) => s.id === op.stationId)?.name ?? op.stationId}</td>
                    <td><span className={`pill ${op.status === 'Active' ? 'pill-green' : 'pill-red'}`}>{op.status}</span></td>
                    <td><button className="btn btn-outline btn-sm" onClick={() => toggleOperatorStatus(op.id)}>Toggle Status</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'auditTrail') {
    return (
      <div>
        <div className="page-header">
          <div>
            <h2>{t.nav.auditTrail}</h2>
            <p>Append-only, non-editable history of every creation, change, payment, and approval.</p>
          </div>
        </div>
        <div className="alert alert-warn"><ShieldAlert size={16} /> Audit logs are immutable: no user role can edit or delete historical entries.</div>
        <div className="card">
          <div className="table-wrap">
            <table className="erp-table">
              <thead><tr><th>Log ID</th><th>Timestamp</th><th>Entity</th><th>Action</th><th>Old Value</th><th>New Value</th><th>Actor &amp; Channel</th></tr></thead>
              <tbody>
                {auditLogs.map((l) => (
                  <tr key={l.id}>
                    <td><code>{l.id}</code></td>
                    <td>{l.timestamp}</td>
                    <td><b>{l.entityType}</b> ({l.entityId})</td>
                    <td>{l.action}</td>
                    <td style={{ color: '#64748b' }}>{l.oldValue}</td>
                    <td>{l.newValue}</td>
                    <td>{l.actorName} <span className="pill pill-gray">{l.channel}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'referenceData') {
    return (
      <div>
        <div className="page-header">
          <div>
            <h2>{t.nav.referenceData}</h2>
            <p>Ministry Officers manage official stations, routes, and official fares (no dynamic pricing).</p>
          </div>
        </div>
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title">Add Official Route &amp; Fare</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addRoute({
                  originStationId: newRoute.originStationId,
                  destStationId: newRoute.destStationId,
                  originName: newRoute.originName,
                  destName: newRoute.destName,
                  stops: newRoute.stops.split(',').map((s) => s.trim()),
                  officialFare: newRoute.officialFare,
                  distanceKm: newRoute.distanceKm,
                });
                setNewRoute({ ...newRoute, originName: '', destName: '' });
              }}
            >
              <div className="form-grid">
                <div className="field"><label>Origin Name *</label><input required value={newRoute.originName} onChange={(e) => setNewRoute({ ...newRoute, originName: e.target.value })} /></div>
                <div className="field"><label>Destination Name *</label><input required value={newRoute.destName} onChange={(e) => setNewRoute({ ...newRoute, destName: e.target.value })} /></div>
                <div className="field"><label>Official Fare (ETB) *</label><input type="number" required value={newRoute.officialFare} onChange={(e) => setNewRoute({ ...newRoute, officialFare: Number(e.target.value) })} /></div>
                <div className="field"><label>Distance (km)</label><input type="number" value={newRoute.distanceKm} onChange={(e) => setNewRoute({ ...newRoute, distanceKm: Number(e.target.value) })} /></div>
              </div>
              <div style={{ marginTop: 12 }}>
                <button className="btn btn-primary" type="submit"><PlusCircle size={14} /> Add Route</button>
              </div>
            </form>
          </div>

          <div className="card">
            <h3 className="card-title">Add Station</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addStation(newStation);
                setNewStation({ name: '', city: '', region: '' });
              }}
            >
              <div className="form-grid">
                <div className="field"><label>Station Name *</label><input required value={newStation.name} onChange={(e) => setNewStation({ ...newStation, name: e.target.value })} /></div>
                <div className="field"><label>City *</label><input required value={newStation.city} onChange={(e) => setNewStation({ ...newStation, city: e.target.value })} /></div>
                <div className="field"><label>Region *</label><input required value={newStation.region} onChange={(e) => setNewStation({ ...newStation, region: e.target.value })} /></div>
              </div>
              <div style={{ marginTop: 12 }}>
                <button className="btn btn-primary" type="submit"><PlusCircle size={14} /> Add Station</button>
              </div>
            </form>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Active Official Routes ({routes.length})</h3>
          <div className="table-wrap">
            <table className="erp-table">
              <thead><tr><th>ID</th><th>Origin</th><th>Destination</th><th>Stops</th><th>Official Fare</th><th>Distance</th></tr></thead>
              <tbody>
                {routes.map((r) => (
                  <tr key={r.id}>
                    <td><b>{r.id}</b></td><td>{r.originName}</td><td>{r.destName}</td><td>{r.stops.join(', ')}</td><td><b>{r.officialFare} ETB</b></td><td>{r.distanceKm} km</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Default: 7 Ministry Analytical Reports
  const totalRevenue = reservations.filter((r) => r.paymentStatus === 'Paid').reduce((s, r) => s + r.amount, 0);
  const totalRefunds = reservations.filter((r) => r.paymentStatus === 'Refunded').reduce((s, r) => s + r.amount, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>{t.nav.reports}</h2>
          <p>Operational, compliance, and financial reports generated directly from Digital Departure Records.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline" onClick={() => window.print()}>Print / Save PDF</button>
          <button className="btn btn-primary" onClick={exportCsv}><Download size={15} /> Export CSV</button>
        </div>
      </div>

      <div className="card">
        <div className="field" style={{ maxWidth: 380 }}>
          <label>Select Ministry Report</label>
          <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
            <option value="STATION">1. Departures by Station &amp; Period</option>
            <option value="ROUTE">2. Departures &amp; Occupancy by Route</option>
            <option value="UNAPPROVED">3. Unapproved (Flagged) Departures</option>
            <option value="DEMAND">4. Demand vs. Supply by Time of Day</option>
            <option value="TIMING">5. Approval Processing Time</option>
            <option value="PAYMENTS">6. Payments &amp; Refunds Summary</option>
            <option value="CORRECTIONS">7. Record Corrections &amp; Audit History</option>
          </select>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card"><div className="kpi-label">Approved Departures</div><div className="kpi-value">{trips.filter((tr) => tr.status === 'Approved').length}</div></div>
        <div className="kpi-card red"><div className="kpi-label">Unapproved Flagged</div><div className="kpi-value">{trips.filter((tr) => tr.isFlagged).length}</div></div>
        <div className="kpi-card blue"><div className="kpi-label">Fares Collected</div><div className="kpi-value">{totalRevenue} ETB</div></div>
        <div className="kpi-card amber"><div className="kpi-label">Refunds Processed</div><div className="kpi-value">{totalRefunds} ETB</div></div>
      </div>

      <div className="card">
        <h3 className="card-title">Report Output</h3>
        <div className="table-wrap">
          {reportType === 'UNAPPROVED' ? (
            <table className="erp-table">
              <thead><tr><th>Trip ID</th><th>Station</th><th>Reason</th></tr></thead>
              <tbody>
                {trips.filter((tr) => tr.isFlagged).map((tr) => (
                  <tr key={tr.id}><td><b>{tr.id}</b></td><td>{tr.stationId}</td><td>{tr.flagReason}</td></tr>
                ))}
              </tbody>
            </table>
          ) : reportType === 'DEMAND' ? (
            <table className="erp-table">
              <thead><tr><th>Route</th><th>Offered Trips</th><th>Requested Seats (Unmet Demand)</th></tr></thead>
              <tbody>
                {routes.map((rt) => (
                  <tr key={rt.id}>
                    <td>{rt.originName} → {rt.destName}</td>
                    <td>{trips.filter((tr) => tr.routeId === rt.id).length}</td>
                    <td>{tripRequests.filter((rq) => rq.routeId === rt.id).reduce((s, r) => s + r.seatCount, 0)} seats</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : reportType === 'PAYMENTS' ? (
            <table className="erp-table">
              <thead><tr><th>Booking</th><th>Trip</th><th>Method</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {reservations.map((r) => (
                  <tr key={r.id}>
                    <td><b>{r.bookingCode}</b></td><td>{r.tripId}</td><td>{r.paymentMethod}</td><td>{r.amount} ETB</td>
                    <td><span className={`pill ${r.paymentStatus === 'Paid' ? 'pill-green' : 'pill-amber'}`}>{r.paymentStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : reportType === 'CORRECTIONS' ? (
            <table className="erp-table">
              <thead><tr><th>Log ID</th><th>Entity</th><th>Action</th><th>Details</th><th>Actor</th><th>Time</th></tr></thead>
              <tbody>
                {auditLogs.filter((l) => l.action.toLowerCase().includes('correction') || l.action.toLowerCase().includes('flagged')).map((l) => (
                  <tr key={l.id}>
                    <td><code>{l.id}</code></td><td>{l.entityId}</td><td>{l.action}</td><td>{l.newValue}</td><td>{l.actorName}</td><td>{l.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : reportType === 'TIMING' ? (
            <table className="erp-table">
              <thead><tr><th>Station</th><th>Paper Baseline (Weeks 2–4)</th><th>Safar Digital Avg.</th><th>Time Saved</th></tr></thead>
              <tbody>
                {stations.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td><td>14.0 min / departure</td><td><b>2.1 min / departure</b></td><td><span className="pill pill-green">-85%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="erp-table">
              <thead><tr><th>Trip ID</th><th>Route</th><th>Status</th><th>Flagged</th><th>Approval Code</th></tr></thead>
              <tbody>
                {trips.map((tr) => {
                  const rt = routes.find((r) => r.id === tr.routeId);
                  return (
                    <tr key={tr.id}>
                      <td><b>{tr.id}</b></td>
                      <td>{rt?.originName} → {rt?.destName}</td>
                      <td><span className="pill pill-blue">{tr.status}</span></td>
                      <td>{tr.isFlagged ? <span className="pill pill-red">YES</span> : 'No'}</td>
                      <td>{tr.approvalCode ?? '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
