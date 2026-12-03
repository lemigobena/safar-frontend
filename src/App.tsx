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
    Phone,
    Search,
    Send,
    Shield,
    TrendingUp,
    UserCheck,
    UserPlus,
    Wifi,
    WifiOff,
} from 'lucide-react';
import { SafarProvider, useSafar } from './context/SafarContext';
import { TRANSLATIONS } from './data/i18n';
import type { Language, UserRole } from './types/safar';
import { LoginPage } from './components/LoginPage';
import { StationOperatorPages } from './components/StationOperatorPages';
import { PassengerPages } from './components/PassengerPages';
import { DriverPages } from './components/DriverPages';
import { MinistryAndAdminPages } from './components/MinistryAndAdminPages';
import { UssdSimulator } from './components/UssdSimulator';

const DEFAULT_TAB: Record<UserRole, string> = {
    STATION_OPERATOR: 'dashboard',
    STATION_ADMIN: 'flagged',
    PASSENGER: 'searchTrips',
    DRIVER: 'demandView',
    MINISTRY_OFFICER: 'reports',
    SYSTEM_ADMIN: 'operators',
};

const ErpShell: React.FC = () => {
    const {
        isAuthenticated,
        currentUserName,
        logout,
        role,
        language,
        setLanguage,
        isOffline,
        setIsOffline,
        notifications,
        markNotificationsRead,
    } = useSafar();
    const t = TRANSLATIONS[language];
    const [activeTab, setActiveTab] = useState<string>(DEFAULT_TAB[role]);
    const [showNotifs, setShowNotifs] = useState(false);

    useEffect(() => {
        setActiveTab(DEFAULT_TAB[role]);
    }, [role]);

    if (!isAuthenticated) {
        return <LoginPage />;
    }

    const unreadCount = notifications.filter((n) => !n.read).length;

    const navItems: { id: string; label: string; icon: React.ReactNode }[] = (() => {
        if (role === 'STATION_OPERATOR') {
            return [
                { id: 'dashboard', label: t.nav.dashboard, icon: <LayoutDashboard size={16} /> },
                { id: 'departures', label: t.nav.departures, icon: <CheckSquare size={16} /> },
                { id: 'drivers', label: t.nav.drivers, icon: <UserPlus size={16} /> },
                { id: 'walkins', label: t.nav.walkins, icon: <CreditCard size={16} /> },
                { id: 'flagged', label: t.nav.flagged, icon: <AlertTriangle size={16} /> },
                { id: 'auditTrail', label: t.nav.auditTrail, icon: <Shield size={16} /> },
            ];
        }
        if (role === 'STATION_ADMIN') {
            return [
                { id: 'flagged', label: t.nav.flagged, icon: <AlertTriangle size={16} /> },
                { id: 'dashboard', label: t.nav.dashboard, icon: <LayoutDashboard size={16} /> },
                { id: 'departures', label: t.nav.departures, icon: <CheckSquare size={16} /> },
                { id: 'auditTrail', label: t.nav.auditTrail, icon: <Shield size={16} /> },
            ];
        }
        if (role === 'PASSENGER') {
            return [
                { id: 'searchTrips', label: t.nav.searchTrips, icon: <Search size={16} /> },
                { id: 'myBookings', label: t.nav.myBookings, icon: <ClipboardList size={16} /> },
                { id: 'requestTrip', label: t.nav.requestTrip, icon: <Send size={16} /> },
            ];
        }
        if (role === 'DRIVER') {
            return [
                { id: 'demandView', label: t.nav.demandView, icon: <TrendingUp size={16} /> },
                { id: 'announceTrip', label: t.nav.announceTrip, icon: <CalendarPlus size={16} /> },
                { id: 'myTrips', label: t.nav.myTrips, icon: <Bus size={16} /> },
            ];
        }
        if (role === 'MINISTRY_OFFICER') {
            return [
                { id: 'reports', label: t.nav.reports, icon: <BarChart3 size={16} /> },
                { id: 'referenceData', label: t.nav.referenceData, icon: <Map size={16} /> },
                { id: 'auditTrail', label: t.nav.auditTrail, icon: <Shield size={16} /> },
            ];
        }
        return [
            { id: 'operators', label: t.nav.operators, icon: <UserCheck size={16} /> },
            { id: 'auditTrail', label: t.nav.auditTrail, icon: <Shield size={16} /> },
        ];
    })();

    const renderContent = () => {
        if (activeTab === 'ussdSim') return <UssdSimulator />;
        if (activeTab === 'auditTrail') return <MinistryAndAdminPages activeTab="auditTrail" />;
        if (role === 'STATION_OPERATOR' || role === 'STATION_ADMIN') {
            return <StationOperatorPages activeTab={activeTab} onNavigate={setActiveTab} />;
        }
        if (role === 'PASSENGER')
            return <PassengerPages activeTab={activeTab} onNavigate={setActiveTab} />;
        if (role === 'DRIVER') return <DriverPages activeTab={activeTab} />;
        return <MinistryAndAdminPages activeTab={activeTab} />;
    };

    const isPassenger = role === 'PASSENGER';

    return (
        <div className={`erp-shell ${isPassenger ? 'passenger-theme' : ''}`}>
            {isPassenger && (
                <style>{`
                  .erp-shell.passenger-theme {
                    --bg: #F6F5F0;
                    --surface: #FFFFFF;
                    --sidebar: #092E1F;
                    --sidebar-hover: #114530;
                    --border: #E4E2D8;
                    --text: #14201A;
                    --muted: #5A6560;
                    --primary: #0B5D3B;
                    --primary-hover: #094D31;
                    font-family: 'Inter', 'Noto Sans Ethiopic', system-ui, -apple-system, sans-serif;
                    -webkit-font-smoothing: antialiased;
                    -moz-osx-font-smoothing: grayscale;
                  }
                  .erp-shell.passenger-theme button,
                  .erp-shell.passenger-theme input,
                  .erp-shell.passenger-theme select,
                  .erp-shell.passenger-theme textarea {
                    font-family: inherit;
                  }
                  .erp-shell.passenger-theme .erp-brand,
                  .erp-shell.passenger-theme .erp-sidebar-footer {
                    border-color: #144933 !important;
                  }
                  .erp-shell.passenger-theme .nav-section-label {
                    color: #9BB8AA;
                  }
                  .erp-shell.passenger-theme .nav-btn {
                    color: #DFECE5;
                  }
                  .erp-shell.passenger-theme .nav-btn.active {
                    background: #0B5D3B;
                    color: #FFFFFF;
                    box-shadow: inset 3px 0 0 #E5A00D;
                  }
                  .erp-shell.passenger-theme .pill-red {
                    background: #E5A00D;
                    color: #14201A;
                  }
                `}</style>
            )}
            <aside className="erp-sidebar">
                <div className="erp-brand">
                    <h1>
                        <Bus size={20} color={isPassenger ? '#E5A00D' : '#14b8a6'} />{' '}
                        {isPassenger
                            ? language === 'AM'
                                ? 'ሰፈር (SAFAR)'
                                : 'SAFAR'
                            : t.appTitle}
                    </h1>
                    {!isPassenger && <p>{t.subtitle}</p>}
                </div>
                <nav className="erp-nav">
                    <div className="nav-section-label">{t.roles[role]}</div>
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(item.id)}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </button>
                    ))}
                    <div className="nav-section-label">Omnichannel</div>
                    <button
                        className={`nav-btn ${activeTab === 'ussdSim' ? 'active' : ''}`}
                        onClick={() => setActiveTab('ussdSim')}
                    >
                        <Phone size={16} />
                        <span>{t.nav.ussdSim}</span>
                    </button>
                </nav>
                <div className="erp-sidebar-footer" style={{ padding: '12px 14px', borderTop: '1px solid #1e293b', fontSize: 12 }}>
                    <div style={{ color: isPassenger ? '#9BB8AA' : '#94a3b8' }}>Signed in as</div>
                    <div style={{ color: '#fff', fontWeight: 600, marginBottom: 8 }}>
                        {currentUserName}
                    </div>
                    <button
                        className="btn btn-outline btn-sm"
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={logout}
                    >
                        <LogOut size={13} /> Sign Out
                    </button>
                </div>
            </aside>

            <div className="erp-main">
                <header
                    className="erp-topbar"
                    style={role === 'PASSENGER' ? { justifyContent: 'flex-end' } : undefined}
                >
                    {role !== 'PASSENGER' && (
                        <div className="topbar-left">
                            <span className="pill pill-green">Prototype · Simulated Data Only</span>
                            <button
                                className={`btn btn-sm ${isOffline ? 'btn-danger' : 'btn-outline'}`}
                                onClick={() => setIsOffline(!isOffline)}
                                title="Toggle offline cache simulation"
                            >
                                {isOffline ? <WifiOff size={13} /> : <Wifi size={13} />}
                                {isOffline ? 'Offline (Cached)' : 'Online'}
                            </button>
                        </div>
                    )}
                    <div className="topbar-right">
                        {role !== 'PASSENGER' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>
                                    {t.roleLabel}:
                                </span>
                                <span className="pill pill-blue" style={{ fontSize: 12 }}>
                                    {t.roles[role]}
                                </span>
                            </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Globe size={15} color={isPassenger ? '#5A6560' : '#475569'} />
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

                        <div style={{ position: 'relative' }}>
                            <button
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                    setShowNotifs(!showNotifs);
                                    markNotificationsRead();
                                }}
                            >
                                <Bell size={15} />
                                {unreadCount > 0 && (
                                    <span className="pill pill-red">{unreadCount}</span>
                                )}
                            </button>
                            {showNotifs && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        right: 0,
                                        top: '115%',
                                        width: 320,
                                        background: '#fff',
                                        border: '1px solid #cbd5e1',
                                        borderRadius: 8,
                                        padding: 12,
                                        zIndex: 50,
                                        boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                                    }}
                                >
                                    <div style={{ fontWeight: 700, marginBottom: 8 }}>
                                        Recent Notifications
                                    </div>
                                    {notifications.slice(0, 5).map((n) => (
                                        <div
                                            key={n.id}
                                            style={{
                                                padding: '6px 0',
                                                borderBottom: '1px solid #f1f5f9',
                                                fontSize: 12,
                                            }}
                                        >
                                            <b>{n.title}</b>{' '}
                                            <span className="pill pill-gray">{n.channel}</span>
                                            <div style={{ color: '#475569' }}>{n.message}</div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="erp-content">
                    {isOffline && (
                        <div
                            className="alert alert-warn"
                            style={{ justifyContent: 'space-between' }}
                        >
                            <span>
                                <WifiOff size={15} /> <b>Offline Mode:</b> Showing last cached trip
                                &amp; booking data. Dial <code>*842#</code> USSD for basic-phone
                                transactions.
                            </span>
                            <button
                                className="btn btn-outline btn-sm"
                                onClick={() => setActiveTab('ussdSim')}
                            >
                                Open USSD (*842#)
                            </button>
                        </div>
                    )}
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

export function App() {
    return (
        <SafarProvider>
            <ErpShell />
        </SafarProvider>
    );
}

export default App;
