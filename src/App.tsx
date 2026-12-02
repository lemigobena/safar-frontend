import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Bus,
  CalendarPlus,
  CheckSquare,
  ClipboardList,
  CreditCard,
  Globe,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Phone,
  Search,
  Send,
  Shield,
  TrendingUp,
  UserCheck,
  UserPlus,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import motLogo from './assets/mot-logo.png';
import { DriverPages } from './components/DriverPages';
import { LoginPage } from './components/LoginPage';
import { MinistryAndAdminPages } from './components/MinistryAndAdminPages';
import { PassengerPages } from './components/PassengerPages';
import { StationAdminPages } from './components/StationAdminPages';
import { StationOperatorPages } from './components/StationOperatorPages';
import { UssdSimulator } from './components/UssdSimulator';
import { SafarProvider } from './context/SafarContext';
import { useSafar } from './context/useSafar';
import { TRANSLATIONS } from './data/i18n';
import type { Language, UserRole } from './types/safar';

const DEFAULT_TAB: Record<UserRole, string> = {
  STATION_ADMIN: 'flagged',
  STATION_OPERATOR: 'dashboard',
  PASSENGER: 'searchTrips',
  DRIVER: 'demandView',
  MINISTRY_OFFICER: 'reports',
  SYSTEM_ADMIN: 'operators',
};

const AuthenticatedShell: React.FC = () => {
  const {
    currentUserName,
    logout,
    role,
    language,
    setLanguage,
    isOffline,
    setIsOffline,
    notifications,
    trips,
    markNotificationsRead,
  } = useSafar();
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<string>(DEFAULT_TAB[role]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    document.title = `${t.roles[role]} | ${t.appTitle} — ${t.ministryName}`;
  }, [t, role]);

  const roleNotifications = notifications.filter((n) => n.recipientRole === role || n.recipientRole === 'ALL');
  const unreadCount = roleNotifications.filter((n) => !n.read).length;
  const activeFlagsCount = trips.filter((tr) => tr.isFlagged).length;

  const navItems: { id: string; label: string; icon: React.ReactNode; badge?: number }[] = (() => {
    if (role === 'STATION_ADMIN') {
      return [
        { id: 'flagged', label: t.nav.flagged, icon: <AlertTriangle size={16} aria-hidden="true" />, badge: activeFlagsCount },
        { id: 'dashboard', label: t.nav.adminDashboard, icon: <LayoutDashboard size={16} aria-hidden="true" /> },
        { id: 'departures', label: t.nav.departures, icon: <CheckSquare size={16} aria-hidden="true" /> },
        { id: 'auditTrail', label: t.nav.auditTrail, icon: <Shield size={16} aria-hidden="true" /> },
      ];
    }
    if (role === 'STATION_OPERATOR') {
      return [
        { id: 'dashboard', label: t.nav.dashboard, icon: <LayoutDashboard size={16} aria-hidden="true" /> },
        { id: 'departures', label: t.nav.departures, icon: <CheckSquare size={16} aria-hidden="true" /> },
        { id: 'drivers', label: t.nav.drivers, icon: <UserPlus size={16} aria-hidden="true" /> },
        { id: 'walkins', label: t.nav.walkins, icon: <CreditCard size={16} aria-hidden="true" /> },
        { id: 'auditTrail', label: t.nav.auditTrail, icon: <Shield size={16} aria-hidden="true" /> },
      ];
    }
    if (role === 'PASSENGER') {
      return [
        { id: 'searchTrips', label: t.nav.searchTrips, icon: <Search size={16} aria-hidden="true" /> },
        { id: 'myBookings', label: t.nav.myBookings, icon: <ClipboardList size={16} aria-hidden="true" /> },
        { id: 'requestTrip', label: t.nav.requestTrip, icon: <Send size={16} aria-hidden="true" /> },
      ];
    }
    if (role === 'DRIVER') {
      return [
        { id: 'demandView', label: t.nav.demandView, icon: <TrendingUp size={16} aria-hidden="true" /> },
        { id: 'announceTrip', label: t.nav.announceTrip, icon: <CalendarPlus size={16} aria-hidden="true" /> },
        { id: 'myTrips', label: t.nav.myTrips, icon: <Bus size={16} aria-hidden="true" /> },
      ];
    }
    if (role === 'MINISTRY_OFFICER') {
      return [
        { id: 'reports', label: t.nav.reports, icon: <BarChart3 size={16} aria-hidden="true" /> },
        { id: 'referenceData', label: t.nav.referenceData, icon: <Map size={16} aria-hidden="true" /> },
        { id: 'auditTrail', label: t.nav.auditTrail, icon: <Shield size={16} aria-hidden="true" /> },
      ];
    }
    return [
      { id: 'operators', label: t.nav.operators, icon: <UserCheck size={16} aria-hidden="true" /> },
      { id: 'auditTrail', label: t.nav.auditTrail, icon: <Shield size={16} aria-hidden="true" /> },
    ];
  })();

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const renderContent = () => {
    if (activeTab === 'ussdSim') return <UssdSimulator />;
    if (activeTab === 'auditTrail') return <MinistryAndAdminPages activeTab="auditTrail" />;
    if (role === 'STATION_ADMIN') return <StationAdminPages activeTab={activeTab} onNavigate={handleNavClick} />;
    if (role === 'STATION_OPERATOR') return <StationOperatorPages activeTab={activeTab} onNavigate={handleNavClick} />;
    if (role === 'PASSENGER') return <PassengerPages activeTab={activeTab} />;
    if (role === 'DRIVER') return <DriverPages activeTab={activeTab} onNavigate={handleNavClick} />;
    return <MinistryAndAdminPages activeTab={activeTab} />;
  };

  return (
    <div className="app-frame">
      <a href="#main-content" className="skip-link visually-hidden">Skip to main content</a>
      <div className="mot-accent-bar" />

      <div className="erp-shell">
        {mobileMenuOpen && (
          <div className="sidebar-scrim" onClick={() => setMobileMenuOpen(false)} aria-hidden="true" />
        )}

        <aside className={`erp-sidebar ${mobileMenuOpen ? 'open' : ''}`} aria-label="Workspace sidebar">
          <div className="erp-brand">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <img src={motLogo} alt="Ministry of Transport Ethiopia" className="brand-logo-img" />
              {mobileMenuOpen && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm mobile-menu-btn"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <div className="brand-meta">
              <span className="brand-system-name">{t.appTitle}</span>
              <span className="brand-system-sub">Group 15</span>
            </div>
          </div>

          <nav className="erp-nav" aria-label="Primary">
            <div className="nav-section-label">{t.roles[role]}</div>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                aria-current={activeTab === item.id ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="nav-badge-count tabular">{item.badge}</span>
                )}
              </button>
            ))}

            <div className="nav-section-label">{t.omnichannelSection}</div>
            <button
              type="button"
              className={`nav-btn ${activeTab === 'ussdSim' ? 'active' : ''}`}
              aria-current={activeTab === 'ussdSim' ? 'page' : undefined}
              onClick={() => handleNavClick('ussdSim')}
            >
              <Phone size={16} aria-hidden="true" />
              <span>{t.nav.ussdSim}</span>
            </button>
          </nav>

          <div className="sidebar-footer">
            <div style={{ color: 'var(--ink-muted)', fontSize: 11.5 }}>{t.signedInAs}</div>
            <div style={{ color: 'var(--ink)', fontWeight: 700, marginBottom: 2 }}>{currentUserName}</div>
            <div style={{ color: 'var(--brand-blue-hover)', fontSize: 11.5, fontWeight: 600, marginBottom: 10 }}>
              {t.roles[role]}
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ width: '100%' }}
              onClick={logout}
            >
              <LogOut size={13} aria-hidden="true" /> {t.signOut}
            </button>
          </div>
        </aside>

        <div className="erp-main">
          <header className="erp-topbar">
            <div className="topbar-left">
              <button
                type="button"
                className="btn btn-outline btn-sm mobile-menu-btn"
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu size={16} />
              </button>
              <span className="pill pill-gray">Simulated Prototype · {t.ministryName}</span>
              <button
                type="button"
                className={`btn btn-sm ${isOffline ? 'btn-gold' : 'btn-outline'}`}
                onClick={() => setIsOffline(!isOffline)}
              >
                {isOffline ? <WifiOff size={13} aria-hidden="true" /> : <Wifi size={13} aria-hidden="true" />}
                {isOffline ? t.offlineLabel : t.onlineLabel}
              </button>
            </div>

            <div className="topbar-right">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-muted)' }}>{t.roleLabel}:</span>
                <span className="pill pill-blue">{t.roles[role]}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} role="group" aria-label="Language selector">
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

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  aria-expanded={showNotifs}
                  aria-label={`${t.notificationsTitle} (${unreadCount} unread)`}
                  onClick={() => {
                    setShowNotifs((v) => !v);
                    markNotificationsRead();
                  }}
                >
                  <Bell size={15} aria-hidden="true" />
                  {unreadCount > 0 && <span className="pill pill-red">{unreadCount}</span>}
                </button>
                {showNotifs && (
                  <div
                    role="region"
                    aria-label={t.notificationsTitle}
                    style={{
                      position: 'absolute',
                      insetInlineEnd: 0,
                      top: '115%',
                      width: 330,
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      padding: 12,
                      zIndex: 50,
                      boxShadow: '0 10px 25px rgba(15, 23, 42, 0.14)',
                    }}
                  >
                    <div style={{ fontWeight: 700, marginBottom: 8 }}>{t.notificationsTitle}</div>
                    {roleNotifications.length === 0 ? (
                      <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{t.noNotifications}</div>
                    ) : (
                      roleNotifications.slice(0, 6).map((n) => (
                        <div key={n.id} style={{ padding: '7px 0', borderBottom: '1px solid #eef2f7', fontSize: 12 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                            <strong>{n.title}</strong>
                            <span className="pill pill-gray">{n.channel}</span>
                          </div>
                          <div style={{ color: 'var(--ink-secondary)', marginTop: 2 }}>{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </header>

          <main id="main-content" className="erp-content" tabIndex={-1}>
            {isOffline && (
              <div className="alert alert-warn" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <WifiOff size={15} aria-hidden="true" /> {t.offlineBanner}
                </span>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => handleNavClick('ussdSim')}>
                  {t.openUssd}
                </button>
              </div>
            )}
            {renderContent()}
          </main>
        </div>
      </div>
    </div>
  );
};

const ErpShell: React.FC = () => {
  const { isAuthenticated, currentUser, role, language } = useSafar();
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (!isAuthenticated) {
      document.documentElement.lang = t.htmlLang;
      document.title = `${t.appTitle} — ${t.ministryName}`;
    }
  }, [isAuthenticated, t]);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return <AuthenticatedShell key={currentUser?.id ?? role} />;
};

export function App() {
  return (
    <SafarProvider>
      <ErpShell />
    </SafarProvider>
  );
}

export default App;
