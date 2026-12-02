import React, { useState } from 'react';
import { Phone } from 'lucide-react';
import { useSafar } from '../context/SafarContext';

export const UssdSimulator: React.FC = () => {
  const { routes, trips, reservations, vehicles, language, setLanguage, reserveSeatSelfService } = useSafar();
  const [step, setStep] = useState<'MAIN' | 'ROUTES' | 'TRIPS' | 'CONFIRM' | 'DONE' | 'LANG'>('MAIN');
  const [input, setInput] = useState('');
  const [chosenRouteId, setChosenRouteId] = useState('');
  const [chosenTripId, setChosenTripId] = useState('');
  const [smsOut, setSmsOut] = useState('');

  const getScreen = () => {
    if (step === 'MAIN') {
      if (language === 'AM') return `SAFAR *842# (አማርኛ)\n1. ጉዞ ፈልግ እና ያዝ\n2. ቋንቋ ቀይር (EN/አማ/AO)\n0. ውጣ`;
      if (language === 'AO') return `SAFAR *842# (Afaan Oromo)\n1. Imala barbaadi & qabadhu\n2. Afaan jijjiiri (EN/AM/AO)\n0. Bahi`;
      return `SAFAR *842# (English)\n1. Find & Reserve Trip\n2. Change Language (EN/AM/AO)\n0. Exit`;
    }
    if (step === 'LANG') {
      return `Select Language:\n1. English\n2. አማርኛ (Amharic)\n3. Afaan Oromo\n0. Back`;
    }
    if (step === 'ROUTES') {
      return `Select Route:\n` + routes.map((r, i) => `${i + 1}. ${r.originName} -> ${r.destName} (${r.officialFare}B)`).join('\n') + `\n0. Back`;
    }
    if (step === 'TRIPS') {
      const list = trips.filter((t) => t.routeId === chosenRouteId && t.status !== 'Cancelled' && t.status !== 'Departed');
      if (list.length === 0) return `No active trips on this route.\n0. Back`;
      return `Select Trip:\n` + list.map((t, i) => {
        const cap = vehicles.find((v) => v.id === t.vehicleId)?.seatCapacity ?? 14;
        const free = cap - reservations.filter((r) => r.tripId === t.id && r.status === 'Confirmed').length;
        return `${i + 1}. ${t.id} @ ${t.plannedDeparture} (${free} free)`;
      }).join('\n') + `\n0. Back`;
    }
    if (step === 'CONFIRM') {
      return `Confirm 1 Seat via Mobile Money?\n(Pay at Station disabled)\n1. Confirm & Pay\n0. Cancel`;
    }
    return `Session Complete.\n${smsOut}\n\nPress 0 for Main Menu.`;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const val = input.trim();
    setInput('');
    if (step === 'MAIN') {
      if (val === '1') setStep('ROUTES');
      else if (val === '2') setStep('LANG');
    } else if (step === 'LANG') {
      if (val === '1') { setLanguage('EN'); setStep('MAIN'); }
      else if (val === '2') { setLanguage('AM'); setStep('MAIN'); }
      else if (val === '3') { setLanguage('AO'); setStep('MAIN'); }
      else if (val === '0') setStep('MAIN');
    } else if (step === 'ROUTES') {
      if (val === '0') setStep('MAIN');
      const rt = routes[Number(val) - 1];
      if (rt) { setChosenRouteId(rt.id); setStep('TRIPS'); }
    } else if (step === 'TRIPS') {
      if (val === '0') setStep('ROUTES');
      const list = trips.filter((t) => t.routeId === chosenRouteId && t.status !== 'Cancelled' && t.status !== 'Departed');
      const tr = list[Number(val) - 1];
      if (tr) { setChosenTripId(tr.id); setStep('CONFIRM'); }
    } else if (step === 'CONFIRM') {
      if (val === '0') setStep('MAIN');
      if (val === '1') {
        const taken = new Set(reservations.filter((r) => r.tripId === chosenTripId && r.status === 'Confirmed').map((r) => r.seatNo));
        let nextSeat = 1;
        while (taken.has(nextSeat)) nextSeat++;
        const res = reserveSeatSelfService({
          tripId: chosenTripId,
          seatNo: nextSeat,
          passengerName: 'USSD User',
          passengerPhone: '+251911009988',
          boardingPoint: 'Main Gate',
          channel: 'USSD',
        });
        setSmsOut(res.msg);
        setStep('DONE');
      }
    } else if (step === 'DONE') {
      setStep('MAIN');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>USSD (*842#) &amp; SMS Basic Phone Simulator</h2>
          <p>Reads and writes to the exact same shared Digital Departure Record as Web &amp; Mobile.</p>
        </div>
      </div>
      <div className="ussd-phone">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, fontSize: 12, color: '#94a3b8' }}>
          <Phone size={14} /> GSM Basic Phone · No Internet Required
        </div>
        <div className="ussd-screen">{getScreen()}</div>
        <form onSubmit={handleSend} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <input
            style={{ flex: 1, padding: '7px 10px', borderRadius: 6, border: 'none' }}
            placeholder="Enter option..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">Send</button>
        </form>
      </div>
    </div>
  );
};
