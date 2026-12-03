/**
 * PassengerPages.tsx — Safar passenger UI wired to SafarContext
 *
 * Features (SRS): FR-05 search, FR-06 seat lock (10 min hold), FR-07 payment,
 * FR-08 cancel + refund status, FR-09 request a trip, FR-14 delay/cancel notices,
 * FR-18 EN / አማ / AO & offline guard. Desktop two-column layout + phone-frame toggle.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSafar } from '../context/SafarContext';
import { TRANSLATIONS } from '../data/i18n';
import type { Language, Reservation, Trip, TripStatus } from '../types/safar';

type Lang = 'en' | 'am' | 'om';
type View = 'find' | 'seat' | 'confirmed' | 'bookings';

const LANG_TO_CODE: Record<Language, Lang> = { EN: 'en', AM: 'am', AO: 'om' };

const STRINGS: Record<string, Record<Lang, string>> = {
    title: { en: 'Passenger', am: 'ተሳፋሪ', om: 'Imaltuu' },
    find: { en: 'Find a trip', am: 'ጉዞ ፈልግ', om: 'Imala barbaadi' },
    bookings: { en: 'My bookings', am: 'የእኔ ቦታ ማስያዣ', om: 'Galmee koo' },
    from: { en: 'From', am: 'ከ', om: 'Eessaa' },
    to: { en: 'To', am: 'ወደ', om: 'Eessatti' },
    date: { en: 'Date', am: 'ቀን', om: 'Guyyaa' },
    search: { en: 'Search trips', am: 'ጉዞ ፈልግ', om: 'Imala barbaadi' },
    free: { en: 'free', am: 'ክፍት', om: 'banaa' },
    selectSeat: { en: 'Select your seat', am: 'መቀመጫ ይምረጡ', om: 'Teessoo filadhu' },
    pay: { en: 'Pay with mobile money', am: 'በሞባይል ገንዘብ ክፈል', om: 'Kaffali' },
    confirmed: { en: 'Booking confirmed', am: 'ቦታ ተይዟል', om: 'Iddoon qabameera' },
    cancel: { en: 'Cancel booking', am: 'ቦታውን ሰርዝ', om: 'Qabannoo haqi' },
    request: { en: 'Request a trip', am: 'ጉዞ ጠይቅ', om: 'Imala gaafadhu' },
    phoneView: { en: 'Phone view', am: 'የስልክ እይታ', om: "Mul'ata bilbilaa" },
};

/* ───────────── Styles (scoped with sp- prefix) ─────────────
 * 2-color system + neutrals:
 *  60% neutral   -> warm off-white #F6F5F0, white cards #FFFFFF, ink #14201A, muted #5A6560
 *  30% primary   -> Forest Green #0B5D3B (headings, tabs, seats, outlines, confirmed)
 *  10% secondary -> Warm Amber #E5A00D (primary CTA buttons, focus ring, hold/delay/pending tints)
 * Typography: Inter + Noto Sans Ethiopic, tabular numerals, 4-step scale (12/14/16/22px).
 */
const CSS = `
.sp{--g:#0B5D3B;--gl:#E6F2EC;--a:#E5A00D;--ah:#D4920B;--y:#FEF5DC;--yt:#6B4A00;--r:#E4E2D8;--rt:#14201A;--bg:#F6F5F0;--ink:#14201A;--mu:#5A6560;--ln:#E4E2D8;
 font-family:'Inter','Noto Sans Ethiopic',system-ui,-apple-system,sans-serif;font-size:14px;line-height:1.45;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;color:var(--ink);background:transparent;padding:0}
.sp *{box-sizing:border-box;font-family:inherit}
.sp-bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:16px}
.sp-bar h1{margin:0;font-size:22px;font-weight:700;letter-spacing:-.02em;line-height:1.25;color:var(--g)}
.sp-ctl{display:flex;gap:12px;align-items:center;font-size:13px;font-weight:600}
.sp select,.sp input[type=text],.sp input[type=date],.sp input[type=number]{border:1px solid #D8D6CC;border-radius:10px;padding:10px 12px;font-size:14px;font-weight:500;background:#fff;color:var(--ink);min-height:44px;width:100%}
.sp select{width:auto}
.sp label{font-size:12px;font-weight:600;letter-spacing:.01em;color:var(--mu);display:block;margin:10px 0 4px}
.sp-frame{display:flex;justify-content:center}
.sp-screen{width:100%;max-width:980px;display:flex;flex-direction:column;gap:16px}
.sp-phone .sp-screen{width:390px;height:780px;border:10px solid #14201A;border-radius:36px;background:var(--bg);padding:14px;overflow:hidden}
.sp-phone .sp-scroll{flex:1;overflow-y:auto}
.sp-scroll{display:flex;flex-direction:column;gap:14px}
.sp-grid{display:grid;grid-template-columns:minmax(280px,360px) 1fr;gap:16px;align-items:start}
.sp-phone .sp-grid,.sp-grid.one{grid-template-columns:1fr}
@media(max-width:760px){.sp-grid{grid-template-columns:1fr}}
.sp-card{background:#fff;border:1px solid var(--ln);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;font-variant-numeric:tabular-nums}
.sp-row{display:flex;justify-content:space-between;align-items:center;gap:10px}
.sp-m{font-size:13px;font-weight:500;color:var(--mu)}
.sp h2{margin:0;font-size:16px;font-weight:600;letter-spacing:-.01em}
.sp-chip{font-size:12px;font-weight:600;padding:4px 10px;border-radius:12px;background:var(--gl);color:var(--g);white-space:nowrap;font-variant-numeric:tabular-nums}
.sp-chip.w{background:var(--y);color:var(--yt)}.sp-chip.b{background:var(--r);color:var(--rt)}
.sp-btn{min-height:48px;border:0;border-radius:12px;background:var(--a);color:var(--ink);font-size:15px;font-weight:600;cursor:pointer;width:100%;transition:background .15s;font-variant-numeric:tabular-nums}
.sp-btn:hover:not(:disabled){background:var(--ah)}
.sp-btn.o{background:#fff;color:var(--g);border:1.5px solid var(--g)}
.sp-btn.o:hover:not(:disabled){background:var(--gl)}
.sp-btn:disabled{opacity:.45;cursor:not-allowed}
.sp-btn:focus-visible,.sp-trip:focus-visible,.sp-seat:focus-visible,.sp-tab:focus-visible{outline:3px solid var(--a);outline-offset:2px}
.sp-trip{all:unset;box-sizing:border-box;display:flex;justify-content:space-between;align-items:center;gap:10px;background:#fff;border:1px solid var(--ln);border-radius:16px;padding:14px 16px;cursor:pointer;width:100%;font-variant-numeric:tabular-nums}
.sp-trip:hover{border-color:var(--g)}
.sp-trip[aria-disabled=true]{opacity:.6;cursor:default}
.sp-time{font-size:22px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.sp-seats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.sp-seat{height:46px;border-radius:10px;border:1.5px solid var(--g);background:#fff;color:var(--g);font-size:14px;font-weight:600;cursor:pointer;font-variant-numeric:tabular-nums}
.sp-seat.t{background:#E4E2D8;border-color:#E4E2D8;color:var(--mu);cursor:not-allowed}
.sp-seat.s{background:var(--g);color:#fff}
.sp-nav{display:none;gap:8px}
.sp-tab{flex:1;min-height:44px;border-radius:12px;border:1px solid var(--ln);background:#fff;color:var(--mu);font-size:14px;font-weight:600;cursor:pointer}
.sp-tab.on{background:var(--g);color:#fff;border-color:var(--g)}
.sp-phone .sp-nav{display:flex;order:2}
.sp-ok{width:64px;height:64px;border-radius:50%;background:var(--g);color:#fff;font-size:32px;font-weight:700;display:flex;align-items:center;justify-content:center;align-self:center}
.sp-link{background:none;border:0;color:var(--g);font-weight:600;font-size:14px;cursor:pointer;min-height:44px;text-decoration:underline}
`;

export const PassengerPages: React.FC<{
    activeTab?: string;
    onNavigate?: (tab: string) => void;
}> = ({ activeTab = 'searchTrips', onNavigate }) => {
    const {
        language,
        currentUserName,
        isOffline,
        routes,
        trips,
        vehicles,
        reservations,
        seatLocks,
        acquireSeatLock,
        releaseSeatLock,
        reserveSeatSelfService,
        cancelReservation,
        submitTripRequest,
    } = useSafar();

    const lang: Lang = LANG_TO_CODE[language];
    const t = (k: string) => STRINGS[k]?.[lang] ?? STRINGS[k]?.en ?? k;
    const noStationPayNote = TRANSLATIONS[language].common.noStationPayNote;

    const [phone, setPhone] = useState(false);
    const [subView, setSubView] = useState<{
        tab: string;
        view: 'find' | 'seat' | 'confirmed';
    } | null>(null);
    const [from, setFrom] = useState('Addis Ababa');
    const [to, setTo] = useState('');
    const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [tripId, setTripId] = useState<string | null>(null);
    const [seat, setSeat] = useState<number | null>(null);
    const [lockExpiresAtMs, setLockExpiresAtMs] = useState<number | null>(null);
    const [nowMs, setNowMs] = useState(() => Date.now());
    const [holdExpiredNotice, setHoldExpiredNotice] = useState(false);

    const [passengerName, setPassengerName] = useState(currentUserName || 'Abebe Kebede');
    const [passengerPhone, setPassengerPhone] = useState('+251911778899');
    const [lastId, setLastId] = useState<string | null>(null);
    const [askingOverride, setAskingOverride] = useState<{ tab: string; open: boolean } | null>(
        null,
    );
    const [reqSeats, setReqSeats] = useState(1);
    const [asked, setAsked] = useState(false);
    const [actionError, setActionError] = useState('');

    const view: View =
        activeTab === 'myBookings'
            ? 'bookings'
            : subView && subView.tab === activeTab
              ? subView.view
              : 'find';

    const asking =
        askingOverride && askingOverride.tab === activeTab
            ? askingOverride.open
            : activeTab === 'requestTrip';

    const setView = (next: View) => {
        if (next === 'bookings') {
            setSubView(null);
            onNavigate?.('myBookings');
            return;
        }
        setSubView({ tab: activeTab, view: next });
        if (activeTab === 'myBookings') {
            onNavigate?.('searchTrips');
        }
    };
    const setAsking = (updater: boolean | ((prev: boolean) => boolean)) => {
        const next = typeof updater === 'function' ? updater(asking) : updater;
        setAskingOverride({ tab: activeTab, open: next });
    };

    const getRoute = (id: string) => routes.find((r) => r.id === id);
    const getVehicle = (id: string) => vehicles.find((v) => v.id === id);
    const trip = trips.find((x) => x.id === tripId) ?? null;

    const releaseRef = useRef(releaseSeatLock);
    useEffect(() => {
        releaseRef.current = releaseSeatLock;
    }, [releaseSeatLock]);

    // 10-minute seat hold (FR-06): ticks countdown and releases seat if timer expires
    useEffect(() => {
        if (view !== 'seat' || seat === null || !lockExpiresAtMs || !tripId) return;
        const id = window.setInterval(() => {
            const current = Date.now();
            setNowMs(current);
            if (current >= lockExpiresAtMs) {
                releaseRef.current(tripId, seat);
                setSeat(null);
                setLockExpiresAtMs(null);
                setHoldExpiredNotice(true);
            }
        }, 1000);
        return () => window.clearInterval(id);
    }, [view, seat, lockExpiresAtMs, tripId]);

    const results = useMemo(() => {
        const qFrom = from.trim().toLowerCase();
        const qTo = to.trim().toLowerCase();
        return trips.filter((x) => {
            if (x.status === 'Departed' || x.status === 'Arrived' || x.status === 'Rejected')
                return false;
            const rt = routes.find((r) => r.id === x.routeId);
            const origin = rt?.originName.toLowerCase() ?? '';
            const dest = rt?.destName.toLowerCase() ?? '';
            return (!qFrom || origin.includes(qFrom)) && (!qTo || dest.includes(qTo));
        });
    }, [trips, routes, from, to]);

    const takenForTrip = (tId: string) =>
        reservations
            .filter((r) => r.tripId === tId && r.status === 'Confirmed')
            .map((r) => r.seatNo);

    const freeCount = (x: Trip) => {
        const cap = getVehicle(x.vehicleId)?.seatCapacity ?? 14;
        const booked = takenForTrip(x.id).length;
        const held = seatLocks.filter((l) => l.tripId === x.id && l.expiresAtMs > nowMs).length;
        return Math.max(0, cap - booked - held);
    };

    const tripOf = (b: Reservation) => trips.find((x) => x.id === b.tripId);

    const openTrip = (x: Trip) => {
        if (x.status === 'Cancelled') return;
        if (tripId && seat !== null) releaseSeatLock(tripId, seat);
        setTripId(x.id);
        setSeat(null);
        setLockExpiresAtMs(null);
        setHoldExpiredNotice(false);
        setActionError('');
        setView('seat');
    };

    const handleSelectSeat = (n: number) => {
        if (!trip || isOffline) return;
        setActionError('');
        setHoldExpiredNotice(false);
        if (seat !== null && seat !== n) {
            releaseSeatLock(trip.id, seat);
        }
        if (seat === n) {
            releaseSeatLock(trip.id, n);
            setSeat(null);
            setLockExpiresAtMs(null);
            return;
        }
        const res = acquireSeatLock(trip.id, n, passengerName.trim() || currentUserName);
        if (!res.ok || !res.expiresAtMs) {
            setActionError(res.msg);
            return;
        }
        setNowMs(res.expiresAtMs - 10 * 60 * 1000);
        setSeat(n);
        setLockExpiresAtMs(res.expiresAtMs);
    };

    const book = () => {
        if (!trip || seat === null || isOffline) return;
        const rt = getRoute(trip.routeId);
        const res = reserveSeatSelfService({
            tripId: trip.id,
            seatNo: seat,
            passengerName: passengerName.trim() || 'Passenger',
            passengerPhone: passengerPhone.trim() || '+251911778899',
            boardingPoint: rt?.originName ?? 'Main Terminal',
            channel: phone ? 'Mobile' : 'Web',
        });
        if (!res.ok || !res.reservationId) {
            setActionError(res.msg);
            return;
        }
        setActionError('');
        setSeat(null);
        setLockExpiresAtMs(null);
        setLastId(res.reservationId);
        setView('confirmed');
    };

    const handleCancel = (b: Reservation) => {
        if (isOffline) return;
        const res = cancelReservation(b.id);
        if (!res.ok) {
            setActionError(res.msg);
            return;
        }
        setActionError('');
        setView('bookings');
    };

    const handleRequestTrip = () => {
        if (isOffline) return;
        const matchedRoute =
            routes.find(
                (r) =>
                    (!from.trim() ||
                        r.originName.toLowerCase().includes(from.trim().toLowerCase())) &&
                    (!to.trim() || r.destName.toLowerCase().includes(to.trim().toLowerCase())),
            ) ?? routes[0];
        if (!matchedRoute) return;
        submitTripRequest({
            routeId: matchedRoute.id,
            passengerName: passengerName.trim() || currentUserName,
            passengerPhone: passengerPhone.trim() || '+251911778899',
            preferredWindow: '14:00–16:00',
            seatCount: reqSeats,
            direction: 'Outbound',
        });
        setAsked(true);
    };

    const holdSeconds =
        seat !== null && lockExpiresAtMs
            ? Math.max(0, Math.floor((lockExpiresAtMs - nowMs) / 1000))
            : 600;
    const mmss = `${String(Math.floor(holdSeconds / 60)).padStart(2, '0')}:${String(holdSeconds % 60).padStart(2, '0')}`;
    const chip = (s: TripStatus) => (
        <span className={`sp-chip ${s === 'Delayed' ? 'w' : s === 'Cancelled' ? 'b' : ''}`}>
            {s}
        </span>
    );

    /* ── Views ── */
    const Find = (
        <div className="sp-grid">
            <div className="sp-card">
                <h2>{t('find')}</h2>
                <div>
                    <label htmlFor="sp-from">{t('from')}</label>
                    <input
                        id="sp-from"
                        type="text"
                        list="sp-stations-list"
                        value={from}
                        onChange={(e) => setFrom(e.target.value)}
                        placeholder="Addis Ababa (Mercato)"
                    />
                    <label htmlFor="sp-to">{t('to')}</label>
                    <input
                        id="sp-to"
                        type="text"
                        list="sp-stations-list"
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                        placeholder="Adama, Hawassa..."
                    />
                    <datalist id="sp-stations-list">
                        {Array.from(new Set(routes.flatMap((r) => [r.originName, r.destName]))).map(
                            (name) => (
                                <option key={name} value={name} />
                            ),
                        )}
                    </datalist>
                    <label htmlFor="sp-date">{t('date')}</label>
                    <input
                        id="sp-date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </div>
                <button className="sp-btn" type="button" onClick={() => setAsked(false)}>
                    {t('search')}
                </button>
                <button
                    className="sp-link"
                    type="button"
                    onClick={() => {
                        setAsking((a) => !a);
                        setAsked(false);
                    }}
                >
                    {t('request')}
                </button>
                {asking && (
                    <div className="sp-card" style={{ background: '#FAFAF6' }}>
                        <label htmlFor="sp-seats">Seats needed</label>
                        <input
                            id="sp-seats"
                            type="number"
                            min={1}
                            max={10}
                            value={reqSeats}
                            onChange={(e) => setReqSeats(Number(e.target.value) || 1)}
                        />
                        <button
                            className="sp-btn o"
                            type="button"
                            disabled={isOffline}
                            onClick={handleRequestTrip}
                        >
                            {t('request')}
                        </button>
                        {asked && (
                            <div className="sp-chip">
                                Request sent. Drivers on this route can now see the demand.
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="sp-scroll">
                <div className="sp-row">
                    <h2>
                        {from || 'All'} → {to || 'All'}
                    </h2>
                    <span className="sp-m">{results.length} trips</span>
                </div>
                {results.length === 0 && (
                    <div className="sp-card">
                        <b>No trips found for this route.</b>
                        <span className="sp-m">
                            Send a request and drivers will see that passengers are waiting.
                        </span>
                    </div>
                )}
                {results.map((x) => {
                    const rt = getRoute(x.routeId);
                    const vh = getVehicle(x.vehicleId);
                    return (
                        <button
                            key={x.id}
                            type="button"
                            className="sp-trip"
                            aria-disabled={x.status === 'Cancelled'}
                            onClick={() => openTrip(x)}
                        >
                            <div>
                                <div className="sp-time">{x.plannedDeparture}</div>
                                <div className="sp-m">
                                    {rt?.originName} → {rt?.destName}
                                </div>
                                <div className="sp-m">
                                    {vh?.vehicleType} · {vh?.plateNo} · {freeCount(x)} {t('free')}
                                </div>
                            </div>
                            <div
                                style={{
                                    textAlign: 'right',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 6,
                                    alignItems: 'flex-end',
                                }}
                            >
                                <b>{rt?.officialFare ?? 180} ETB</b>
                                {chip(x.status)}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );

    const activeRoute = trip ? getRoute(trip.routeId) : undefined;
    const activeVehicle = trip ? getVehicle(trip.vehicleId) : undefined;
    const activeTaken = trip ? takenForTrip(trip.id) : [];
    const activeHeldByOther = trip
        ? seatLocks
              .filter((l) => l.tripId === trip.id && l.expiresAtMs > nowMs && l.seatNo !== seat)
              .map((l) => l.seatNo)
        : [];

    const Seat = trip && activeRoute && activeVehicle && (
        <div className="sp-grid">
            <div className="sp-card">
                <div className="sp-row">
                    <b>
                        {activeRoute.originName} → {activeRoute.destName}
                    </b>
                    {chip(trip.status)}
                </div>
                <span className="sp-m">
                    {date} · {trip.plannedDeparture} · {activeVehicle.plateNo}
                </span>
                <div className="sp-row">
                    <span className="sp-m">Seat</span>
                    <b>{seat ? String(seat).padStart(2, '0') : '—'}</b>
                </div>
                <div className="sp-row">
                    <span className="sp-m">Official fare</span>
                    <b>{activeRoute.officialFare} ETB</b>
                </div>

                <div>
                    <label htmlFor="sp-pname">Passenger name</label>
                    <input
                        id="sp-pname"
                        type="text"
                        value={passengerName}
                        onChange={(e) => setPassengerName(e.target.value)}
                    />
                    <label htmlFor="sp-pphone">Phone (+2519...)</label>
                    <input
                        id="sp-pphone"
                        type="text"
                        value={passengerPhone}
                        onChange={(e) => setPassengerPhone(e.target.value)}
                    />
                </div>

                {seat !== null && (
                    <div className="sp-chip w" style={{ padding: '10px 14px' }}>
                        Seat {String(seat).padStart(2, '0')} held for you: {mmss}
                    </div>
                )}
                {seat === null && holdExpiredNotice && (
                    <div className="sp-chip b">Hold expired. Choose a seat again.</div>
                )}
                {actionError && <div className="sp-chip w">{actionError}</div>}

                <button
                    className="sp-btn"
                    type="button"
                    disabled={seat === null || isOffline}
                    onClick={book}
                >
                    {t('pay')} · {activeRoute.officialFare} ETB
                </button>
                <span className="sp-m">{noStationPayNote}</span>
                <button
                    className="sp-link"
                    type="button"
                    onClick={() => {
                        if (seat !== null) releaseSeatLock(trip.id, seat);
                        setSeat(null);
                        setLockExpiresAtMs(null);
                        setView('find');
                    }}
                >
                    ← {t('find')}
                </button>
            </div>

            <div className="sp-card">
                <div className="sp-row">
                    <h2>{t('selectSeat')}</h2>
                    <span className="sp-m">
                        {activeVehicle.vehicleType} · {activeVehicle.seatCapacity}
                    </span>
                </div>
                <div className="sp-seats" role="group" aria-label="Seat map">
                    {Array.from(
                        { length: Math.min(activeVehicle.seatCapacity, 16) },
                        (_, i) => i + 1,
                    ).map((n) => {
                        const taken = activeTaken.includes(n) || activeHeldByOther.includes(n);
                        return (
                            <button
                                key={n}
                                type="button"
                                className={`sp-seat ${taken ? 't' : ''} ${seat === n ? 's' : ''}`}
                                disabled={taken || isOffline}
                                aria-pressed={seat === n}
                                aria-label={`Seat ${n}${taken ? ', taken' : ''}`}
                                onClick={() => handleSelectSeat(n)}
                            >
                                {String(n).padStart(2, '0')}
                            </button>
                        );
                    })}
                </div>
                {activeVehicle.seatCapacity > 16 && (
                    <span className="sp-m">
                        Showing the first 16 of {activeVehicle.seatCapacity} seats (demo).
                    </span>
                )}
            </div>
        </div>
    );

    const last = reservations.find((b) => b.id === lastId);
    const lastTrip = last ? tripOf(last) : undefined;
    const lastRoute = lastTrip ? getRoute(lastTrip.routeId) : undefined;
    const lastVehicle = lastTrip ? getVehicle(lastTrip.vehicleId) : undefined;

    const Confirmed = last && lastTrip && (
        <div className="sp-grid one" style={{ maxWidth: 520, margin: '0 auto' }}>
            <div className="sp-card">
                <div className="sp-ok" aria-hidden="true">
                    ✓
                </div>
                <h2 style={{ textAlign: 'center', fontSize: 22 }}>{t('confirmed')}</h2>
                <span className="sp-m" style={{ textAlign: 'center' }}>
                    A confirmation SMS was sent to your phone.
                </span>
                {[
                    ['Booking code', last.bookingCode],
                    ['Route', `${lastRoute?.originName ?? '—'} → ${lastRoute?.destName ?? '—'}`],
                    ['Departure', lastTrip.plannedDeparture],
                    ['Vehicle', lastVehicle?.plateNo ?? '—'],
                    ['Seat', String(last.seatNo).padStart(2, '0')],
                    ['Payment', `Paid ${last.amount} ETB (Mobile Money)`],
                ].map(([k, v]) => (
                    <div className="sp-row" key={k}>
                        <span className="sp-m">{k}</span>
                        <b>{v}</b>
                    </div>
                ))}
                <button className="sp-btn" type="button" onClick={() => setView('bookings')}>
                    {t('bookings')}
                </button>
                <button
                    className="sp-btn o"
                    type="button"
                    disabled={isOffline}
                    onClick={() => handleCancel(last)}
                >
                    {t('cancel')}
                </button>
            </div>
        </div>
    );

    const Bookings = (
        <div className="sp-scroll" style={{ maxWidth: 720 }}>
            <h2>{t('bookings')}</h2>
            {actionError && <div className="sp-chip w">{actionError}</div>}
            {reservations.length === 0 && (
                <div className="sp-card">No bookings yet. Find a trip to get started.</div>
            )}
            {reservations.map((b) => {
                const x = tripOf(b);
                const rt = x ? getRoute(x.routeId) : undefined;
                const vh = x ? getVehicle(x.vehicleId) : undefined;
                const cancelled = b.status === 'Cancelled' || x?.status === 'Cancelled';
                const hasRefund =
                    b.paymentStatus === 'Refunded' || b.paymentStatus === 'Refund Pending';
                return (
                    <div className="sp-card" key={b.id}>
                        <div className="sp-row">
                            <b>
                                {rt?.originName ?? '—'} → {rt?.destName ?? '—'}
                            </b>
                            <span className="sp-m">{b.bookingCode}</span>
                        </div>
                        <span className="sp-m">
                            {x?.plannedDeparture ?? '—'} · Seat {String(b.seatNo).padStart(2, '0')}{' '}
                            · {vh?.plateNo ?? '—'} · {b.passengerName}
                        </span>
                        <div
                            className="sp-row"
                            style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}
                        >
                            {cancelled ? (
                                <span className="sp-chip b">
                                    {b.status === 'Cancelled'
                                        ? 'Cancelled by you'
                                        : (x?.delayNote ?? 'Cancelled')}
                                </span>
                            ) : x?.status === 'Delayed' ? (
                                <span className="sp-chip w">Delayed · {x.delayNote}</span>
                            ) : (
                                <span className="sp-chip">Confirmed</span>
                            )}
                            {hasRefund && (
                                <span className="sp-chip w">
                                    {b.paymentStatus} · {b.amount} ETB
                                </span>
                            )}
                        </div>
                        {!cancelled && (
                            <button
                                className="sp-btn o"
                                type="button"
                                disabled={isOffline}
                                onClick={() => handleCancel(b)}
                            >
                                {t('cancel')}
                            </button>
                        )}
                    </div>
                );
            })}
        </div>
    );

    const body =
        view === 'find'
            ? Find
            : view === 'seat'
              ? Seat
              : view === 'confirmed'
                ? Confirmed
                : Bookings;

    return (
        <div className={`sp ${phone ? 'sp-phone' : ''}`}>
            <style>{CSS}</style>
            <div className="sp-bar">
                <h1>Safar · {t('title')}</h1>
                <div className="sp-ctl">
                    {isOffline && <span className="sp-chip w">Offline (Read-Only Cache)</span>}
                    <label
                        style={{
                            margin: 0,
                            display: 'flex',
                            gap: 6,
                            alignItems: 'center',
                            color: 'inherit',
                        }}
                    >
                        <input
                            type="checkbox"
                            checked={phone}
                            onChange={(e) => setPhone(e.target.checked)}
                            style={{ width: 18, height: 18, minHeight: 0 }}
                        />
                        {t('phoneView')}
                    </label>
                </div>
            </div>
            <div className="sp-frame">
                <div className="sp-screen">
                    <div className="sp-scroll" style={{ flex: 1 }}>
                        {body}
                    </div>
                    <div className="sp-nav">
                        <button
                            type="button"
                            className={`sp-tab ${view === 'find' || view === 'seat' ? 'on' : ''}`}
                            onClick={() => setView('find')}
                        >
                            {t('find')}
                        </button>
                        <button
                            type="button"
                            className={`sp-tab ${view === 'bookings' || view === 'confirmed' ? 'on' : ''}`}
                            onClick={() => setView('bookings')}
                        >
                            {t('bookings')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PassengerPages;
