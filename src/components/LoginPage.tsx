import React, { useState } from 'react';
import { Bus, Globe, Lock, LogIn, ShieldCheck, UserCheck } from 'lucide-react';
import { useSafar } from '../context/SafarContext';
import { TRANSLATIONS } from '../data/i18n';
import type { Language, UserRole } from '../types/safar';

const DEMO_ROLES: {
  role: UserRole;
  title: string;
  email: string;
  badge: string;
  desc: string;
}[] = [
  {
    role: 'STATION_OPERATOR',
    title: 'Station Operator',
    email: 'mekdes.op@motl.gov.et',
    badge: 'pill-green',
    desc: 'Registered by Admin. Registers drivers (National ID), books walk-ins, manages payments & approves departures.',
  },
  {
    role: 'STATION_ADMIN',
    title: 'Station Administrator',
    email: 'samuel.admin@motl.gov.et',
    badge: 'pill-blue',
    desc: 'Station oversight: reviews flagged departures, records post-departure corrections & monitors queues.',
  },
  {
    role: 'PASSENGER',
    title: 'Passenger',
    email: 'abebe.passenger@safar.et',
    badge: 'pill-blue',
    desc: 'Searches trips, locks seats, pays digitally via Mobile Money, requests trips & tracks refunds.',
  },
  {
    role: 'DRIVER',
    title: 'Driver (Independent)',
    email: 'dawit.driver@safar.et',
    badge: 'pill-amber',
    desc: 'Views outbound & return demand, announces intended trips, views manifest & reports delays.',
  },
  {
    role: 'MINISTRY_OFFICER',
    title: 'Ministry Officer (MoTL)',
    email: 'selamawit.motl@gov.et',
    badge: 'pill-gray',
    desc: 'Views all 7 analytical reports, exports CSV/PDF, inspects audit trail & sets official fares.',
  },
  {
    role: 'SYSTEM_ADMIN',
    title: 'System Administrator',
    email: 'root.admin@safar.et',
    badge: 'pill-red',
    desc: 'Registers Station Operators & Officers, monitors system health & runs PostgreSQL backups.',
  },
];

export const LoginPage: React.FC = () => {
  const { language, setLanguage, loginAsRole } = useSafar();
  const t = TRANSLATIONS[language];

  const [identifier, setIdentifier] = useState('mekdes.op@motl.gov.et');
  const [password, setPassword] = useState('Safar@2026');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [error, setError] = useState('');

  const isLocked = failedAttempts >= 5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    if (!identifier.trim() || password.length < 4) {
      const next = failedAttempts + 1;
      setFailedAttempts(next);
      setError(
        next >= 5
          ? 'Account temporarily locked for 15 minutes after 5 consecutive failed attempts (FR-01).'
          : `Invalid credentials. Attempt ${next} of 5.`
      );
      return;
    }
    const matched = DEMO_ROLES.find((d) => d.email.toLowerCase() === identifier.trim().toLowerCase());
    loginAsRole(matched ? matched.role : 'STATION_OPERATOR');
  };

  return (
    <div className="login-wrapper">
      <div className="login-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Bus size={24} color="#14b8a6" />
          <div>
            <div style={{ fontWeight: 800, fontSize: 17, color: '#0f172a' }}>{t.appTitle}</div>
            <div style={{ fontSize: 11.5, color: '#64748b' }}>{t.subtitle}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Globe size={15} color="#475569" />
          {(['EN', 'AM', 'AO'] as Language[]).map((lang) => (
            <button
              key={lang}
              className={`btn btn-sm ${language === lang ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setLanguage(lang)}
            >
              {lang === 'AM' ? 'አማ' : lang}
            </button>
          ))}
        </div>
      </div>

      <div className="login-center">
        <div className="login-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <ShieldCheck size={20} color="#0f766e" />
            <h2 style={{ margin: 0, fontSize: 20 }}>Sign in to Safar</h2>
          </div>
          <p style={{ margin: '0 0 16px', color: '#64748b', fontSize: 13 }}>
            Role-Based Access Control (RBAC) · Addis Ababa University Group 15 Prototype
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field" style={{ marginBottom: 12 }}>
              <label>Email or Phone Number (+251...)</label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="email@motl.gov.et or +2519..."
              />
            </div>
            <div className="field" style={{ marginBottom: 14 }}>
              <label>Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px' }} type="submit" disabled={isLocked}>
              <Lock size={15} /> {isLocked ? 'Account Locked (15m)' : 'Sign In'}
            </button>
          </form>
        </div>

        {/* Bottom Quick Role Sign-In Grid */}
        <div className="login-roles-section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <h3 style={{ margin: 0, fontSize: 15, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
              <UserCheck size={16} color="#0f766e" /> Quick Demo Sign-In — All 6 System Roles
            </h3>
            <span style={{ fontSize: 12, color: '#64748b' }}>Click any role below to enter directly</span>
          </div>
          <div className="roles-grid">
            {DEMO_ROLES.map((item) => (
              <div key={item.role} className="role-demo-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 13.5 }}>{item.title}</span>
                  <span className={`pill ${item.badge}`}>{item.role.replace('_', ' ')}</span>
                </div>
                <p style={{ margin: '0 0 8px', fontSize: 12, color: '#475569', minHeight: 34 }}>{item.desc}</p>
                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 8 }}>
                  <code>{item.email}</code>
                </div>
                <button
                  className="btn btn-outline btn-sm"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => loginAsRole(item.role)}
                >
                  <LogIn size={13} /> Sign in as {item.title}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
