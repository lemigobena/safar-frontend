import React, { useState } from 'react';
import { MessageSquare, Phone } from 'lucide-react';
import { isSeatActiveLock } from '../utils/safarHelpers';
import { useSafar } from '../context/useSafar';
import { TRANSLATIONS } from '../data/i18n';

type Step =
  | 'MAIN'
  | 'PAX_ROUTES'
  | 'PAX_TRIPS'
  | 'PAX_CONFIRM'
  | 'STATUS_INPUT'
  | 'DRV_ROUTES'
  | 'DRV_TIME'
  | 'LANG'
  | 'DONE';

export const UssdSimulator: React.FC = () => {
  const {
    routes,
    trips,
    drivers,
    vehicles,
    reservations,
    tripRequests,
    notifications,
    language,
    setLanguage,
    reserveSeatSelfService,
    announceTrip,
  } = useSafar();
  const t = TRANSLATIONS[language];

  const [step, setStep] = useState<Step>('MAIN');
  const [input, setInput] = useState('');
  const [chosenRouteId, setChosenRouteId] = useState('');
  const [chosenTripId, setChosenTripId] = useState('');
  const [sessionOut, setSessionOut] = useState('');

  const activeTripsOnRoute = (rid: string) =>
    trips.filter((tr) => tr.routeId === rid && !['Cancelled', 'Departed', 'Arrived', 'Rejected'].includes(tr.status));

  const getScreen = () => {
    if (step === 'MAIN') {
      if (language === 'AM') {
        return `SAFAR *842# (አማርኛ)\n1. ጉዞ ፈልግ እና ያዝ\n2. የቦታ / የጉዞ ሁኔታ አረጋግጥ\n3. አሽከርካሪ፡ ፍላጎት እና ጉዞ አሳውቅ\n4. ቋንቋ ቀይር (EN/አማ/AO)`;
      }
      if (language === 'AO') {
        return `SAFAR *842# (Afaan Oromo)\n1. Imala barbaadi & qabadhu\n2. Haala galmee mirkaneessi\n3. Konkolaachisaa: Fedhii & Beeksisuu\n4. Afaan jijjiiri (EN/AM/AO)`;
      }
      return `SAFAR *842# (English)\n1. Find & Reserve Trip\n2. Check Booking / Trip Status\n3. Driver: Demand & Announce Trip\n4. Change Language (EN/AM/AO)`;
    }
    if (step === 'LANG') {
      return `Select Language:\n1. English\n2. አማርኛ (Amharic)\n3. Afaan Oromo\n0. Back`;
    }
    if (step === 'PAX_ROUTES') {
      return (
        `Select Route:\n` +
        routes.map((r, i) => `${i + 1}. ${r.originName} -> ${r.destName} (${r.officialFare}B)`).join('\n') +
        `\n0. Back`
      );
    }
    if (step === 'PAX_TRIPS') {
      const list = activeTripsOnRoute(chosenRouteId);
      if (list.length === 0) return `No active trips on this route.\n0. Back`;
      return (
        `Select Trip:\n` +
        list
          .map((tr, i) => {
            const cap = vehicles.find((v) => v.id === tr.vehicleId)?.seatCapacity ?? 14;
            const free = cap - reservations.filter((r) => r.tripId === tr.id && isSeatActiveLock(r)).length;
            return `${i + 1}. ${tr.id} @ ${tr.plannedDeparture} (${free} free)`;
          })
          .join('\n') +
        `\n0. Back`
      );
    }
    if (step === 'PAX_CONFIRM') {
      const tr = trips.find((x) => x.id === chosenTripId);
      const rt = tr ? routes.find((r) => r.id === tr.routeId) : undefined;
      return `Confirm 1 Seat on ${chosenTripId}?\nFare: ${rt?.officialFare ?? 180} ETB (Telebirr)\nPay at Station disabled.\n1. Confirm & Pay\n0. Cancel`;
    }
    if (step === 'STATUS_INPUT') {
      return `Enter Booking Code (e.g. SFR-4910)\nor Trip ID (e.g. TRP-104):\n0. Back`;
    }
    if (step === 'DRV_ROUTES') {
      return (
        `Driver Demand & Announce:\n` +
        routes
          .map((r, i) => {
            const retReq = tripRequests
              .filter((rq) => rq.routeId === r.id && rq.direction === 'Return')
              .reduce((s, x) => s + x.seatCount, 0);
            return `${i + 1}. ${r.originName}->${r.destName} (Ret:${retReq})`;
          })
          .join('\n') +
        `\n0. Back`
      );
    }
    if (step === 'DRV_TIME') {
      const rt = routes.find((r) => r.id === chosenRouteId);
      return `Announce ${rt?.originName}->${rt?.destName}\nDriver: ${drivers[0]?.name}\nSelect Departure Time:\n1. 15:00  2. 16:30  3. 18:00\n0. Back`;
    }
    return `${sessionOut}\n\nPress 0 for Main Menu.`;
  };

  const processInput = (raw: string) => {
    const val = raw.trim();
    if (!val) return;
    setInput('');

    if (step === 'MAIN') {
      if (val === '1') setStep('PAX_ROUTES');
      else if (val === '2') setStep('STATUS_INPUT');
      else if (val === '3') setStep('DRV_ROUTES');
      else if (val === '4') setStep('LANG');
    } else if (step === 'LANG') {
      if (val === '1') { setLanguage('EN'); setStep('MAIN'); }
      else if (val === '2') { setLanguage('AM'); setStep('MAIN'); }
      else if (val === '3') { setLanguage('AO'); setStep('MAIN'); }
      else if (val === '0') setStep('MAIN');
    } else if (step === 'PAX_ROUTES') {
      if (val === '0') setStep('MAIN');
      const rt = routes[Number(val) - 1];
      if (rt) { setChosenRouteId(rt.id); setStep('PAX_TRIPS'); }
    } else if (step === 'PAX_TRIPS') {
      if (val === '0') setStep('PAX_ROUTES');
      const list = activeTripsOnRoute(chosenRouteId);
      const tr = list[Number(val) - 1];
      if (tr) { setChosenTripId(tr.id); setStep('PAX_CONFIRM'); }
    } else if (step === 'PAX_CONFIRM') {
      if (val === '0') { setStep('MAIN'); return; }
      if (val === '1') {
        const taken = new Set(reservations.filter((r) => r.tripId === chosenTripId && isSeatActiveLock(r)).map((r) => r.seatNo));
        let nextSeat = 1;
        while (taken.has(nextSeat)) nextSeat++;
        const res = reserveSeatSelfService({
          tripId: chosenTripId,
          seatNo: nextSeat,
          passengerName: 'USSD Passenger',
          passengerPhone: '+251911009988',
          boardingPoint: 'Main Gate',
          channel: 'USSD',
          method: 'Telebirr',
        });
        setSessionOut(res.msg);
        setStep('DONE');
      }
    } else if (step === 'STATUS_INPUT') {
      if (val === '0') { setStep('MAIN'); return; }
      const q = val.toUpperCase();
      const resMatch = reservations.find((r) => r.bookingCode.toUpperCase() === q);
      if (resMatch) {
        const tr = trips.find((x) => x.id === resMatch.tripId);
        setSessionOut(`Booking ${resMatch.bookingCode}\nTrip: ${resMatch.tripId} (${tr?.status})\nSeat #${resMatch.seatNo} · ${resMatch.paymentStatus}`);
        setStep('DONE');
        return;
      }
      const tripMatch = trips.find((tr) => tr.id.toUpperCase() === q);
      if (tripMatch) {
        const rt = routes.find((r) => r.id === tripMatch.routeId);
        setSessionOut(`Trip ${tripMatch.id}\n${rt?.originName} -> ${rt?.destName}\nDep: ${tripMatch.plannedDeparture} · Status: ${tripMatch.status}`);
        setStep('DONE');
        return;
      }
      setSessionOut(`No booking or trip found for "${q}".`);
      setStep('DONE');
    } else if (step === 'DRV_ROUTES') {
      if (val === '0') { setStep('MAIN'); return; }
      const rt = routes[Number(val) - 1];
      if (rt) { setChosenRouteId(rt.id); setStep('DRV_TIME'); }
    } else if (step === 'DRV_TIME') {
      if (val === '0') { setStep('DRV_ROUTES'); return; }
      const slots: Record<string, string> = { '1': '15:00', '2': '16:30', '3': '18:00' };
      const chosenTime = slots[val];
      if (chosenTime) {
        const drv = drivers[0];
        const veh = vehicles.find((v) => v.driverId === drv?.id);
        const rt = routes.find((r) => r.id === chosenRouteId);
        if (drv && veh && rt) {
          const res = announceTrip({
            routeId: rt.id,
            stationId: rt.originStationId,
            driverId: drv.id,
            vehicleId: veh.id,
            travelDate: '2026-12-03',
            plannedDeparture: chosenTime,
          });
          setSessionOut(res.msg);
          setStep('DONE');
        }
      }
    } else if (step === 'DONE') {
      setStep('MAIN');
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    processInput(input);
  };

  const smsNotifications = notifications.filter((n) => n.channel === 'SMS').slice(0, 8);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{t.nav.ussdSim}</h1>
          <p>Basic-phone GSM service (*842#) for both Passengers and Drivers, sharing the exact same Digital Departure Record (FR-15).</p>
        </div>
      </div>

      <div className="grid-split">
        <div className="card" style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="ussd-phone">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, fontSize: 12, color: '#cbd5e1' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Phone size={13} aria-hidden="true" /> Ethio Telecom GSM · *842#
              </span>
              <span>No Data Needed</span>
            </div>
            <div className="ussd-screen" role="region" aria-live="polite" aria-label="USSD screen output">
              {getScreen()}
            </div>
            <form onSubmit={handleSend} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <label htmlFor="ussd-input" className="visually-hidden">USSD Reply</label>
              <input
                id="ussd-input"
                style={{ flex: 1, padding: '7px 10px', borderRadius: 6, border: 'none', fontSize: 13.5 }}
                placeholder="Reply (1, 2, 0, SFR-4910)..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button className="btn btn-primary btn-sm" type="submit">Send</button>
            </form>
            <div className="keypad-grid" aria-label="Quick digit keypad">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
                <button
                  key={k}
                  type="button"
                  className="keypad-btn"
                  onClick={() => {
                    if (step === 'STATUS_INPUT' && k !== '0') {
                      setInput((prev) => prev + k);
                    } else {
                      processInput(k);
                    }
                  }}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <span className="card-title-inner">
              <MessageSquare size={16} color="var(--brand-blue)" aria-hidden="true" />
              Simulated SMS Gateway Dispatches ({smsNotifications.length})
            </span>
          </div>
          <p style={{ marginTop: 0, fontSize: 12.5, color: 'var(--ink-muted)' }}>
            Live SMS confirmations, approval codes, and delay/cancellation alerts triggered by actions across Web, Mobile, and USSD.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {smsNotifications.map((sms) => (
              <div
                key={sms.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 12px',
                  background: 'var(--surface-muted)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <strong style={{ fontSize: 13 }}>{sms.title}</strong>
                  <span className="pill pill-blue">{sms.language} · SMS</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>{sms.message}</div>
                <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 4 }} className="tabular">
                  {sms.timestamp} · To: {sms.recipientRole}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
