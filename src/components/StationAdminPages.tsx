import React, { useId, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileWarning,
  Flag,
  Printer,
  Radar,
  Search,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import motLogo from '../assets/mot-logo.png';
import { getTodayIsoDate, isSeatActiveLock } from '../utils/safarHelpers';
import { useSafar } from '../context/useSafar';
import { TRANSLATIONS } from '../data/i18n';
import { ModalDialog } from './ModalDialog';
import { PaymentStatusBadge, TripStatusBadge } from './StatusBadge';

export const StationAdminPages: React.FC<{
  activeTab: string;
  onNavigate: (tab: string) => void;
}> = ({ activeTab, onNavigate }) => {
  const {
    language,
    currentUser,
    stations,
    routes,
    drivers,
    vehicles,
    trips,
    reservations,
    accounts,
    approveOrRejectDeparture,
    flagTripManually,
    scanOverdueDepartures,
    recordCorrection,
  } = useSafar();
  const t = TRANSLATIONS[language];

  const [stationFilter, setStationFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [flagViewFilter, setFlagViewFilter] = useState<'ACTIVE' | 'RESOLVED' | 'ALL'>('ACTIVE');
  const [selectedTripId, setSelectedTripId] = useState<string>(
    trips.find((tr) => tr.isFlagged)?.id ?? trips[0]?.id ?? ''
  );
  const [correctionNote, setCorrectionNote] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [slipTripId, setSlipTripId] = useState<string | null>(null);
  const [flagDialogTripId, setFlagDialogTripId] = useState<string | null>(null);
  const [manualFlagReason, setManualFlagReason] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const searchInputId = useId();
  const stationSelectId = useId();

  const getRoute = (id: string) => routes.find((r) => r.id === id);
  const getDriver = (id: string) => drivers.find((d) => d.id === id);
  const getVehicle = (id: string) => vehicles.find((v) => v.id === id);
  const getStation = (id: string) => stations.find((s) => s.id === id);
  const activeSeatsForTrip = (tripId: string) =>
    reservations.filter((r) => r.tripId === tripId && isSeatActiveLock(r));

  const [today] = useState(getTodayIsoDate);

  const isDriverCompliant = (tripId: string) => {
    const tr = trips.find((x) => x.id === tripId);
    const dr = tr ? getDriver(tr.driverId) : undefined;
    const vh = tr ? getVehicle(tr.vehicleId) : undefined;
    const issues: string[] = [];
    if (!dr?.nationalId) issues.push('Missing National ID');
    if (dr?.status === 'Suspended') issues.push('Driver suspended');
    if (dr && dr.licenseExpiry < today) issues.push(`License expired (${dr.licenseExpiry})`);
    if (!vh?.plateNo) issues.push('Missing plate');
    if (vh && vh.permitExpiry < today) issues.push(`Permit expired (${vh.permitExpiry})`);
    return issues;
  };

  const stationScopedTrips = trips.filter((tr) => {
    if (stationFilter !== 'ALL' && tr.stationId !== stationFilter) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    const rt = getRoute(tr.routeId);
    const dr = getDriver(tr.driverId);
    const vh = getVehicle(tr.vehicleId);
    return (
      tr.id.toLowerCase().includes(q) ||
      (rt?.originName.toLowerCase().includes(q) ?? false) ||
      (rt?.destName.toLowerCase().includes(q) ?? false) ||
      (dr?.name.toLowerCase().includes(q) ?? false) ||
      (dr?.nationalId.toLowerCase().includes(q) ?? false) ||
      (vh?.plateNo.toLowerCase().includes(q) ?? false)
    );
  });

  const activeFlagsCount = trips.filter((tr) => tr.isFlagged).length;
  const resolvedCorrectionsCount = trips.filter((tr) => !tr.isFlagged && tr.correctionNote).length;
  const pendingApprovalCount = trips.filter((tr) => tr.status === 'Boarding' || tr.status === 'Announced').length;
  const complianceAlertCount = trips.filter((tr) => isDriverCompliant(tr.id).length > 0).length;

  const handleOverdueScan = () => {
    const res = scanOverdueDepartures();
    if (res.flaggedCount === 0) {
      setFeedback({ ok: true, msg: 'Threshold check complete: no additional overdue unapproved departures detected.' });
    } else {
      setFeedback({
        ok: false,
        msg: `Threshold check flagged ${res.flaggedCount} overdue unapproved departure(s): ${res.flaggedIds.join(', ')}.`,
      });
      setSelectedTripId(res.flaggedIds[0]);
      setFlagViewFilter('ACTIVE');
    }
  };

  const handleManualFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagDialogTripId) return;
    const res = flagTripManually(flagDialogTripId, manualFlagReason);
    setFeedback(res);
    if (res.ok) {
      setSelectedTripId(flagDialogTripId);
      setFlagDialogTripId(null);
      setManualFlagReason('');
      setFlagViewFilter('ACTIVE');
    }
  };

  // Shared Digital Departure Record Inspector Card (for Flagged & Departures views)
  const renderRecordInspector = (focusTrip: (typeof trips)[number] | undefined) => {
    if (!focusTrip) {
      return (
        <div className="card">
          <p style={{ color: 'var(--ink-muted)', margin: 0 }}>Select a trip record to inspect compliance, manifest, and audit history.</p>
        </div>
      );
    }
    const focusRoute = getRoute(focusTrip.routeId);
    const focusDriver = getDriver(focusTrip.driverId);
    const focusVehicle = getVehicle(focusTrip.vehicleId);
    const focusStation = getStation(focusTrip.stationId);
    const focusManifest = activeSeatsForTrip(focusTrip.id);
    const issues = isDriverCompliant(focusTrip.id);
    const canApproveOrReject = !['Departed', 'Arrived', 'Cancelled'].includes(focusTrip.status);

    return (
      <div className="card">
        <div className="card-title">
          <span className="card-title-inner">
            <ClipboardCheck size={17} color="var(--brand-blue)" aria-hidden="true" />
            Record {focusTrip.id} · {focusStation?.name}
          </span>
          <TripStatusBadge
            status={focusTrip.status}
            isFlagged={focusTrip.isFlagged}
            wasCorrected={Boolean(focusTrip.correctionNote)}
          />
        </div>

        <dl
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '10px 16px',
            margin: '0 0 14px',
            padding: 12,
            background: 'var(--surface-muted)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)',
          }}
        >
          <div>
            <dt style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>Route &amp; Official Fare</dt>
            <dd style={{ margin: '2px 0 0', fontWeight: 600 }}>
              {focusRoute?.originName} → {focusRoute?.destName} ({focusRoute?.officialFare} ETB)
            </dd>
          </div>
          <div>
            <dt style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>Schedule / Actual</dt>
            <dd className="tabular" style={{ margin: '2px 0 0' }}>
              {focusTrip.travelDate} · Plan {focusTrip.plannedDeparture}
              {focusTrip.actualDeparture ? ` · Out ${focusTrip.actualDeparture}` : ''}
            </dd>
          </div>
          <div>
            <dt style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>Driver &amp; National ID</dt>
            <dd style={{ margin: '2px 0 0' }}>
              {focusDriver?.name} <br />
              <code className="mono">{focusDriver?.nationalId}</code>
            </dd>
          </div>
          <div>
            <dt style={{ fontSize: 11.5, color: 'var(--ink-muted)', fontWeight: 600 }}>Vehicle &amp; Capacity</dt>
            <dd style={{ margin: '2px 0 0' }}>
              {focusVehicle?.plateNo} ({focusVehicle?.vehicleType}) · {focusManifest.length}/{focusVehicle?.seatCapacity} seats
            </dd>
          </div>
        </dl>

        {/* Compliance Checklist */}
        {issues.length > 0 ? (
          <div className="alert alert-error" role="status">
            <AlertTriangle size={16} aria-hidden="true" />
            <div>
              <strong>Compliance Blockers Detected:</strong> {issues.join(' · ')}
            </div>
          </div>
        ) : (
          <div className="alert alert-success">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>
              Driver National ID, license ({focusDriver?.licenseNo}, exp. {focusDriver?.licenseExpiry}), and operating permit ({focusVehicle?.permitNo}) verified valid.
            </span>
          </div>
        )}

        {/* Approval Info */}
        {focusTrip.approvalCode && (
          <div className="alert alert-info" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <span>
              <ShieldCheck size={16} aria-hidden="true" style={{ verticalAlign: 'text-bottom', marginInlineEnd: 6 }} />
              Approved by <strong>{focusTrip.approvedBy}</strong> ({focusTrip.approvedAt}) · Code:{' '}
              <code className="mono">{focusTrip.approvalCode}</code>
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSlipTripId(focusTrip.id)}>
              <Printer size={13} aria-hidden="true" /> {t.common.printSlip}
            </button>
          </div>
        )}

        {/* Flag Banner & Correction Form */}
        {focusTrip.isFlagged && (
          <div className="alert alert-error" style={{ flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <Flag size={16} aria-hidden="true" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <strong>Active Unapproved / Compliance Flag</strong>
                <div style={{ marginTop: 2 }}>{focusTrip.flagReason}</div>
                <div style={{ fontSize: 11.5, marginTop: 3 }}>
                  Flagged by {focusTrip.flaggedBy ?? 'System'} at {focusTrip.flaggedAt ?? focusTrip.actualDeparture}
                </div>
              </div>
            </div>
            <form
              style={{ display: 'flex', gap: 8, width: '100%', flexWrap: 'wrap' }}
              onSubmit={(e) => {
                e.preventDefault();
                const res = recordCorrection(focusTrip.id, correctionNote);
                setFeedback(res);
                if (res.ok) setCorrectionNote('');
              }}
            >
              <label htmlFor={`corr-${focusTrip.id}`} className="visually-hidden">
                Post-departure correction explanation
              </label>
              <input
                id={`corr-${focusTrip.id}`}
                required
                style={{ flex: '1 1 240px', padding: '6px 10px', borderRadius: 6, border: '1px solid #f08e88' }}
                placeholder="Enter post-departure correction note (original flag stays in audit trail)..."
                value={correctionNote}
                onChange={(e) => setCorrectionNote(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                {t.common.saveCorrection}
              </button>
            </form>
          </div>
        )}

        {/* Resolved Correction History */}
        {!focusTrip.isFlagged && focusTrip.correctionNote && (
          <div className="alert alert-warn" style={{ flexDirection: 'column', gap: 4 }}>
            <strong>Resolved Post-Departure Correction</strong>
            <div>
              <strong>Original Flag:</strong> {focusTrip.flagReason}
            </div>
            <div>
              <strong>Correction Note:</strong> {focusTrip.correctionNote}
            </div>
            <div style={{ fontSize: 11.5 }}>
              Recorded by {focusTrip.resolvedBy} at {focusTrip.resolvedAt}
            </div>
          </div>
        )}

        {/* Passenger Manifest Summary */}
        <div style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: 13.5, margin: '0 0 8px' }}>
            Passenger Manifest ({focusManifest.length} active)
          </h2>
          {focusManifest.length === 0 ? (
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-muted)' }}>No confirmed seats on this trip yet.</p>
          ) : (
            <div className="table-region" tabIndex={0} role="region" aria-label={`Manifest for ${focusTrip.id}`}>
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">Seat</th>
                    <th scope="col">Passenger</th>
                    <th scope="col">Channel</th>
                    <th scope="col">Payment</th>
                    <th scope="col">Code</th>
                  </tr>
                </thead>
                <tbody>
                  {focusManifest.map((m) => (
                    <tr key={m.id}>
                      <td className="tabular"><strong>#{m.seatNo}</strong></td>
                      <td>
                        {m.passengerName}
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{m.passengerPhone}</div>
                      </td>
                      <td><span className="pill pill-gray">{m.channel}</span></td>
                      <td><PaymentStatusBadge status={m.paymentStatus} /></td>
                      <td><code className="mono">{m.bookingCode}</code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Oversight & Approval Actions */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          {!focusTrip.isFlagged && (
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => {
                setFlagDialogTripId(focusTrip.id);
                setManualFlagReason('');
              }}
            >
              <Flag size={14} aria-hidden="true" /> {t.common.flagAction}
            </button>
          )}

          {canApproveOrReject ? (
            <>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setFeedback(approveOrRejectDeparture(focusTrip.id, 'Approved'))}
              >
                <CheckCircle2 size={14} aria-hidden="true" /> {t.common.approve}
              </button>
              <input
                aria-label="Rejection reason"
                style={{ flex: '1 1 160px', minHeight: 30, padding: '4px 10px', border: '1px solid var(--border-control)', borderRadius: 6, fontSize: 12.5 }}
                placeholder="Rejection reason if rejecting..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  const res = approveOrRejectDeparture(focusTrip.id, 'Rejected', rejectReason);
                  setFeedback(res);
                  if (res.ok) setRejectReason('');
                }}
              >
                <XCircle size={14} aria-hidden="true" /> {t.common.reject}
              </button>
            </>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
              Departure clearance locked (trip status is <strong>{focusTrip.status}</strong>; use post-departure correction or manual flag for audit adjustments).
            </span>
          )}
        </div>
      </div>
    );
  };

  // TAB 1: FLAGGED DEPARTURES & POST-DEPARTURE CORRECTIONS
  if (activeTab === 'flagged') {
    const filteredList = stationScopedTrips.filter((tr) => {
      if (flagViewFilter === 'ACTIVE') return tr.isFlagged;
      if (flagViewFilter === 'RESOLVED') return !tr.isFlagged && Boolean(tr.correctionNote);
      return true;
    });
    const focusTrip = trips.find((tr) => tr.id === selectedTripId) ?? filteredList[0];

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.flagged}</h1>
            <p>
              Investigate unapproved departures, run overdue threshold checks, raise manual flags, and record post-departure corrections (FR-12).
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-gold" onClick={handleOverdueScan}>
              <Radar size={15} aria-hidden="true" /> Scan Overdue Unapproved
            </button>
          </div>
        </div>

        {feedback && (
          <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`} role="status">
            <span>{feedback.msg}</span>
          </div>
        )}

        <div className="tab-strip" role="tablist" aria-label="Flagged departure filters">
          <button
            type="button"
            role="tab"
            aria-selected={flagViewFilter === 'ACTIVE'}
            className={`tab-pill ${flagViewFilter === 'ACTIVE' ? 'active' : ''}`}
            onClick={() => setFlagViewFilter('ACTIVE')}
          >
            <Flag size={13} aria-hidden="true" /> Active Flags ({activeFlagsCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={flagViewFilter === 'RESOLVED'}
            className={`tab-pill ${flagViewFilter === 'RESOLVED' ? 'active' : ''}`}
            onClick={() => setFlagViewFilter('RESOLVED')}
          >
            <CheckCircle2 size={13} aria-hidden="true" /> Resolved Corrections ({resolvedCorrectionsCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={flagViewFilter === 'ALL'}
            className={`tab-pill ${flagViewFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setFlagViewFilter('ALL')}
          >
            All Trips ({stationScopedTrips.length})
          </button>
        </div>

        <div className="grid-split">
          <div className="card">
            <div className="card-title">
              <span>{flagViewFilter === 'ACTIVE' ? 'Flagged Queue' : flagViewFilter === 'RESOLVED' ? 'Resolved Post-Departure Corrections' : 'All Station Departures'} ({filteredList.length})</span>
            </div>
            <div className="table-region" tabIndex={0} role="region" aria-label="Flagged departures queue">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">Trip</th>
                    <th scope="col">Terminal &amp; Route</th>
                    <th scope="col">Driver / Plate</th>
                    <th scope="col">Status</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredList.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 20 }}>
                        No records match this filter.
                      </td>
                    </tr>
                  ) : (
                    filteredList.map((tr) => {
                      const rt = getRoute(tr.routeId);
                      const dr = getDriver(tr.driverId);
                      const vh = getVehicle(tr.vehicleId);
                      const st = getStation(tr.stationId);
                      return (
                        <tr key={tr.id} className={focusTrip?.id === tr.id ? 'row-selected' : ''}>
                          <td className="tabular">
                            <strong>{tr.id}</strong>
                            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{tr.plannedDeparture}</div>
                          </td>
                          <td>
                            {st?.code} · {rt?.originName} → {rt?.destName}
                          </td>
                          <td>
                            {dr?.name}
                            <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{vh?.plateNo}</div>
                          </td>
                          <td>
                            <TripStatusBadge
                              status={tr.status}
                              isFlagged={tr.isFlagged}
                              wasCorrected={Boolean(tr.correctionNote)}
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => setSelectedTripId(tr.id)}
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {renderRecordInspector(focusTrip)}
        </div>

        {/* Manual Flag Modal */}
        <ModalDialog
          open={Boolean(flagDialogTripId)}
          onClose={() => setFlagDialogTripId(null)}
          title={`Flag Departure ${flagDialogTripId ?? ''}`}
        >
          <form onSubmit={handleManualFlagSubmit}>
            <p style={{ marginTop: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>
              Raising a manual flag marks this departure for Station Administrator and Ministry Officer investigation and appends an immutable entry to <code>Audit_Logs</code>.
            </p>
            <div className="field" style={{ marginBottom: 14 }}>
              <label htmlFor="manual-flag-reason">Mandatory Flag Reason *</label>
              <textarea
                id="manual-flag-reason"
                required
                value={manualFlagReason}
                onChange={(e) => setManualFlagReason(e.target.value)}
                placeholder="e.g., Vehicle bypassed gate clearance / Passenger manifest discrepancy..."
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn-outline" onClick={() => setFlagDialogTripId(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-danger">
                <Flag size={14} aria-hidden="true" /> Confirm Flag
              </button>
            </div>
          </form>
        </ModalDialog>

        {renderApprovalSlipModal()}
      </div>
    );
  }

  // TAB 2: DEPARTURE VERIFICATION
  if (activeTab === 'departures') {
    const focusTrip = trips.find((tr) => tr.id === selectedTripId) ?? stationScopedTrips[0];
    return (
      <div>
        <div className="page-header">
          <div>
            <h1>{t.nav.departures}</h1>
            <p>Verify driver National ID, license/permit expiry, and booked passenger manifest before clearance.</p>
          </div>
        </div>
        {feedback && (
          <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`} role="status">
            <span>{feedback.msg}</span>
          </div>
        )}
        <div className="grid-split">
          <div className="card">
            <div className="card-title">Departures Queue ({stationScopedTrips.length})</div>
            <div className="table-region" tabIndex={0} role="region" aria-label="Departures verification queue">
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
                  {stationScopedTrips.map((tr) => {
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
                        <td>
                          <TripStatusBadge
                            status={tr.status}
                            isFlagged={tr.isFlagged}
                            wasCorrected={Boolean(tr.correctionNote)}
                          />
                        </td>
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
          {renderRecordInspector(focusTrip)}
        </div>
        {renderApprovalSlipModal()}
      </div>
    );
  }

  function renderApprovalSlipModal() {
    const st = slipTripId ? trips.find((x) => x.id === slipTripId) : undefined;
    const sr = st ? getRoute(st.routeId) : undefined;
    const sd = st ? getDriver(st.driverId) : undefined;
    const sv = st ? getVehicle(st.vehicleId) : undefined;
    const sStation = st ? getStation(st.stationId) : undefined;
    return (
      <ModalDialog
        open={Boolean(st)}
        onClose={() => setSlipTripId(null)}
        title="Ministry of Transport — Digital Departure Approval Slip"
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setSlipTripId(null)}>
              Close
            </button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={14} aria-hidden="true" /> Print Slip
            </button>
          </>
        }
      >
        {st && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
              <img src={motLogo} alt="Ministry of Transport" style={{ height: 38 }} />
              <span className="pill pill-green">OFFICIAL CLEARANCE</span>
            </div>
            <dl style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, margin: 0, fontSize: 13 }}>
              <div><dt style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>Approval Code</dt><dd style={{ margin: 0, fontWeight: 700 }}><code className="mono">{st.approvalCode}</code></dd></div>
              <div><dt style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>Trip &amp; Terminal</dt><dd style={{ margin: 0 }}><strong>{st.id}</strong> · {sStation?.name}</dd></div>
              <div><dt style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>Route</dt><dd style={{ margin: 0 }}>{sr?.originName} → {sr?.destName}</dd></div>
              <div><dt style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>Planned Time</dt><dd className="tabular" style={{ margin: 0 }}>{st.travelDate} {st.plannedDeparture}</dd></div>
              <div><dt style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>Driver &amp; NID</dt><dd style={{ margin: 0 }}>{sd?.name} (<code className="mono">{sd?.nationalId}</code>)</dd></div>
              <div><dt style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>Vehicle</dt><dd style={{ margin: 0 }}>{sv?.plateNo} ({sv?.vehicleType})</dd></div>
              <div><dt style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>Verified By</dt><dd style={{ margin: 0 }}>{st.approvedBy} ({st.approvedByRole})</dd></div>
              <div><dt style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>Decision Timestamp</dt><dd className="tabular" style={{ margin: 0 }}>{st.approvedAt}</dd></div>
            </dl>
          </div>
        )}
      </ModalDialog>
    );
  }

  // DEFAULT TAB: STATION ADMINISTRATOR OVERSIGHT & QUEUE MONITOR
  const stationStaff = accounts.filter(
    (a) =>
      (a.role === 'STATION_OPERATOR' || a.role === 'STATION_ADMIN') &&
      (stationFilter === 'ALL' || a.stationId === stationFilter)
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{t.nav.adminDashboard}</h1>
          <p>
            Station oversight for <strong>{currentUser?.name ?? 'Bekalu Addisu'}</strong> · Monitor terminal departure queues, license/permit compliance, and operator desks.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-gold" onClick={handleOverdueScan}>
            <Radar size={15} aria-hidden="true" /> Scan Overdue Trips
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('flagged')}>
            <Flag size={15} aria-hidden="true" /> Review Flagged ({activeFlagsCount})
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`} role="status">
          <span>{feedback.msg}</span>
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card danger">
          <div className="kpi-card-top">
            <span className="kpi-label">Active Unapproved Flags</span>
            <span className="kpi-dot" aria-hidden="true" />
          </div>
          <div className="kpi-value">{activeFlagsCount}</div>
          <div className="kpi-sub">Requires post-departure review</div>
        </div>
        <div className="kpi-card gold">
          <div className="kpi-card-top">
            <span className="kpi-label">Pending Queue</span>
            <span className="kpi-dot" aria-hidden="true" />
          </div>
          <div className="kpi-value">{pendingApprovalCount}</div>
          <div className="kpi-sub">Announced or currently boarding</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">Compliance Warnings</span>
            <span className="kpi-dot" aria-hidden="true" />
          </div>
          <div className="kpi-value">{complianceAlertCount}</div>
          <div className="kpi-sub">Expired license/permit trips</div>
        </div>
        <div className="kpi-card success">
          <div className="kpi-card-top">
            <span className="kpi-label">Resolved Corrections</span>
            <span className="kpi-dot" aria-hidden="true" />
          </div>
          <div className="kpi-value">{resolvedCorrectionsCount}</div>
          <div className="kpi-sub">Logged in immutable audit trail</div>
        </div>
      </div>

      {/* Filter Bar */}
      <search className="card" style={{ padding: '12px 16px' }}>
        <div className="form-grid" style={{ alignItems: 'end' }}>
          <div className="field">
            <label htmlFor={stationSelectId}>Terminal Filter</label>
            <select
              id={stationSelectId}
              value={stationFilter}
              onChange={(e) => setStationFilter(e.target.value)}
            >
              <option value="ALL">{t.common.allStations}</option>
              {stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor={searchInputId}>
              <Search size={12} aria-hidden="true" style={{ verticalAlign: 'middle', marginInlineEnd: 4 }} />
              Search Trip, Driver, NID, or Plate
            </label>
            <input
              id={searchInputId}
              type="search"
              placeholder="e.g. TRP-099, AA-3-11209, Adama..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </search>

      {/* Queue Oversight Table */}
      <div className="card">
        <div className="card-title">
          <span className="card-title-inner">
            <Clock size={16} color="var(--brand-blue)" aria-hidden="true" />
            Terminal Queue &amp; Compliance Matrix ({stationScopedTrips.length})
          </span>
        </div>
        <div className="table-region" tabIndex={0} role="region" aria-label="Terminal queue and compliance matrix">
          <table className="erp-table">
            <caption className="visually-hidden">Digital departure records and compliance status across stations</caption>
            <thead>
              <tr>
                <th scope="col">Trip &amp; Time</th>
                <th scope="col">Terminal &amp; Route</th>
                <th scope="col">Driver (NID)</th>
                <th scope="col">Compliance Check</th>
                <th scope="col">Seats</th>
                <th scope="col">Status</th>
                <th scope="col">Oversight</th>
              </tr>
            </thead>
            <tbody>
              {stationScopedTrips.map((tr) => {
                const rt = getRoute(tr.routeId);
                const dr = getDriver(tr.driverId);
                const vh = getVehicle(tr.vehicleId);
                const st = getStation(tr.stationId);
                const booked = activeSeatsForTrip(tr.id).length;
                const issues = isDriverCompliant(tr.id);
                return (
                  <tr key={tr.id}>
                    <td className="tabular">
                      <strong>{tr.id}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{tr.plannedDeparture}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{st?.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                        {rt?.originName} → {rt?.destName}
                      </div>
                    </td>
                    <td>
                      {dr?.name}
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                        <code className="mono">{dr?.nationalId}</code> · {vh?.plateNo}
                      </div>
                    </td>
                    <td>
                      {issues.length === 0 ? (
                        <span className="pill pill-green">
                          <CheckCircle2 size={11} aria-hidden="true" /> Docs Valid
                        </span>
                      ) : (
                        <span className="pill pill-red">
                          <FileWarning size={11} aria-hidden="true" /> {issues[0]}
                        </span>
                      )}
                    </td>
                    <td className="tabular">
                      <strong>{booked}</strong> / {vh?.seatCapacity}
                    </td>
                    <td>
                      <TripStatusBadge
                        status={tr.status}
                        isFlagged={tr.isFlagged}
                        wasCorrected={Boolean(tr.correctionNote)}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setSelectedTripId(tr.id);
                          onNavigate(tr.isFlagged ? 'flagged' : 'departures');
                        }}
                      >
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

      {/* Station Operators & Admins on Duty */}
      <div className="card">
        <div className="card-title">
          <span className="card-title-inner">
            <Users size={16} color="var(--brand-blue)" aria-hidden="true" />
            Station Staff &amp; Terminal Coverage ({stationStaff.length})
          </span>
        </div>
        <div className="table-region" tabIndex={0} role="region" aria-label="Station operators and administrators">
          <table className="erp-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Role</th>
                <th scope="col">Assigned Terminal</th>
                <th scope="col">Station Trips</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {stationStaff.map((staff) => {
                const st = getStation(staff.stationId ?? '');
                const stTrips = trips.filter((tr) => tr.stationId === staff.stationId).length;
                return (
                  <tr key={staff.id}>
                    <td>
                      <strong>{staff.name}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{staff.email}</div>
                    </td>
                    <td><span className="pill pill-blue">{t.roles[staff.role]}</span></td>
                    <td>{st?.name ?? 'All Stations'}</td>
                    <td className="tabular">{stTrips} active</td>
                    <td>
                      <span className={`pill ${staff.status === 'Active' ? 'pill-green' : 'pill-red'}`}>
                        {staff.status}
                      </span>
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
