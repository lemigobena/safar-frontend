import React, { useState } from 'react';
import { Eye, EyeOff, Globe, Lock, LogIn, ShieldCheck, UserCheck } from 'lucide-react';
import motLogo from '../assets/mot-logo.png';
import { useSafar } from '../context/useSafar';
import { TRANSLATIONS } from '../data/i18n';
import type { Language, UserRole } from '../types/safar';

const ROLE_CARDS: {
  role: UserRole;
  accountId: string;
  memberName: string;
  email: string;
  phone: string;
  badgeClass: string;
  summary: string;
}[] = [
  {
    role: 'STATION_ADMIN',
    accountId: 'USR-02',
    memberName: 'Bekalu Addisu',
    email: 'bekalu.admin@motl.gov.et',
    phone: '+251911450099',
    badgeClass: 'pill-blue',
    summary: 'Monitors station queues, flags unapproved or overdue departures, records post-departure corrections & verifies compliance.',
  },
  {
    role: 'STATION_OPERATOR',
    accountId: 'USR-01',
    memberName: 'Olit Oljira',
    email: 'olit.op@motl.gov.et',
    phone: '+251911450011',
    badgeClass: 'pill-green',
    summary: 'Registers drivers (mandatory National ID) & vehicles, books walk-in seats, settles refunds & approves departures.',
  },
  {
    role: 'PASSENGER',
    accountId: 'USR-03',
    memberName: 'Misganaw Habtamu',
    email: 'misganaw@safar.et',
    phone: '+251911778899',
    badgeClass: 'pill-blue',
    summary: 'Searches real-time trips, locks seats for 10 min, pays digitally via Mobile Money, requests trips & tracks refunds.',
  },
  {
    role: 'DRIVER',
    accountId: 'USR-04',
    memberName: 'Fita Alemayehu',
    email: 'fita.driver@safar.et',
    phone: '+251911234567',
    badgeClass: 'pill-gold',
    summary: 'Inspects outbound & return passenger demand (informational only), announces intended trips, checks manifest & reports delays.',
  },
  {
    role: 'MINISTRY_OFFICER',
    accountId: 'USR-05',
    memberName: 'Hire Bikila',
    email: 'hire.motl@gov.et',
    phone: '+251911990001',
    badgeClass: 'pill-gray',
    summary: 'Generates all 7 analytical MoTL reports with CSV/PDF export, inspects immutable audit trail & sets official fares.',
  },
  {
    role: 'SYSTEM_ADMIN',
    accountId: 'USR-06',
    memberName: 'Abel Tezare',
    email: 'abel.admin@safar.et',
    phone: '+251911000001',
    badgeClass: 'pill-red',
    summary: 'Provisions Station Operator/Admin/Officer accounts, checks gateway health & manages PostgreSQL snapshots.',
  },
];

export const LoginPage: React.FC = () => {
  const { language, setLanguage, authenticate, loginAsAccount } = useSafar();
  const t = TRANSLATIONS[language];

  const [identifier, setIdentifier] = useState('bekalu.admin@motl.gov.et');
  const [password, setPassword] = useState('Safar@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [error, setError] = useState('');

  const isLocked = failedAttempts >= 5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    const res = authenticate(identifier, password);
    if (!res.ok) {
      const next = failedAttempts + 1;
      setFailedAttempts(next);
      setError(
        next >= 5
          ? 'Account locked for 15 minutes after 5 consecutive failed attempts (FR-01).'
          : `${res.msg} (Attempt ${next} of 5)`
      );
      return;
    }
    setError('');
  };

  return (
    <div className="login-wrapper">
      <div className="mot-accent-bar" />
      <header className="login-topbar">
        <div className="brand-logo-wrap">
          <img src={motLogo} alt="Ministry of Transport Ethiopia" className="brand-logo-img" />
          <div style={{ borderInlineStart: '1px solid var(--border)', paddingInlineStart: 12 }}>
            <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--brand-blue-deep)', letterSpacing: '0.03em' }}>
              {t.appTitle}
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{t.subtitle}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Globe size={15} color="var(--ink-muted)" aria-hidden="true" />
          {(['EN', 'AM', 'AO'] as Language[]).map((lang) => (
            <button
              key={lang}
              type="button"
              className={`btn btn-sm ${language === lang ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setLanguage(lang)}
            >
              {lang === 'AM' ? 'አማ' : lang}
            </button>
          ))}
        </div>
      </header>

      <main className="login-main">
        <section className="login-card" aria-labelledby="signin-heading">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <ShieldCheck size={20} color="var(--brand-blue)" aria-hidden="true" />
            <h1 id="signin-heading" style={{ margin: 0, fontSize: 20 }}>Sign in to Safar</h1>
          </div>
          <p style={{ margin: '0 0 18px', color: 'var(--ink-muted)', fontSize: 13 }}>
            Role-Based Access Control · Simulated Prototype (Group 15, AAU)
          </p>

          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} aria-labelledby="signin-heading">
            <div className="field" style={{ marginBottom: 14 }}>
              <label htmlFor="login-identifier">Official Email or Phone (+251...)</label>
              <input
                id="login-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="email@motl.gov.et or +2519..."
              />
            </div>

            <div className="field" style={{ marginBottom: 16 }}>
              <label htmlFor="login-password">Password</label>
              <div className="input-with-toggle">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="input-toggle-btn"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <span className="field-hint">
                Demo password for all seeded accounts: <code className="mono">Safar@2026</code>
              </span>
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%', paddingBlock: 10 }}
              type="submit"
              disabled={isLocked}
            >
              <Lock size={15} aria-hidden="true" />
              {isLocked ? 'Account Locked (15m)' : 'Sign In'}
            </button>
          </form>
        </section>

        <section className="login-roles-panel" aria-labelledby="quick-roles-heading">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <h2 id="quick-roles-heading" style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 7 }}>
              <UserCheck size={17} color="var(--brand-blue)" aria-hidden="true" />
              Role Workspaces — Group 15 Demo Accounts
            </h2>
            <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
              One shared Digital Departure Record across all 6 roles
            </span>
          </div>

          <div className="roles-grid">
            {ROLE_CARDS.map((item) => (
              <div key={item.role} className="role-demo-card">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>{item.memberName}</div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--brand-blue-hover)' }}>{t.roles[item.role]}</div>
                    </div>
                    <span className={`pill ${item.badgeClass}`}>{item.role.replace('_', ' ')}</span>
                  </div>
                  <p style={{ margin: '4px 0 8px', fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.4 }}>
                    {item.summary}
                  </p>
                </div>

                <div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginBottom: 8 }}>
                    <code className="mono">{item.email}</code>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ width: '100%' }}
                    onClick={() => loginAsAccount(item.accountId)}
                  >
                    <LogIn size={13} aria-hidden="true" /> Enter as {item.memberName}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
