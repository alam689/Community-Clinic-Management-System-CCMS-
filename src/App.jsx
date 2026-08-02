import React, { useCallback, useEffect, useState } from 'react';
import { Icon, ToastHost } from './components/ui.jsx';
import FMT from './data/fmt.js';
import {
  ALERTS, CLINIC, STAFF, TODAY, waitingQueue, dueImmunization, lowStock,
  pendingReferrals, overdueANC, samCases, ATTENDANCE_SERIES,
} from './data/mock.js';

import Login from './screens/Login.jsx';
import Dashboard from './screens/Dashboard.jsx';
import ClinicProfile from './screens/ClinicProfile.jsx';
import Patients from './screens/Patients.jsx';
import Register from './screens/Register.jsx';
import OPD from './screens/OPD.jsx';
import Maternal from './screens/Maternal.jsx';
import ChildHealth from './screens/ChildHealth.jsx';
import Immunization from './screens/Immunization.jsx';
import FamilyPlanning from './screens/FamilyPlanning.jsx';
import Medicines from './screens/Medicines.jsx';
import Referrals from './screens/Referrals.jsx';
import Education from './screens/Education.jsx';
import Reports from './screens/Reports.jsx';
import Staff from './screens/Staff.jsx';

/* Navigation is grouped data, never hand-written markup (DESIGN-SYSTEM §5). */
const NAV = [
  { group: 'Overview', items: [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'clinic', label: 'Clinic profile', icon: 'clinic' },
  ]},
  { group: 'Patient care', items: [
    { id: 'patients', label: 'Patient registry', icon: 'patients' },
    { id: 'opd', label: 'Outpatient (OPD)', icon: 'consult', count: () => waitingQueue.length },
  ]},
  { group: 'Programmes', items: [
    { id: 'maternal', label: 'Maternal health', icon: 'maternal', count: () => overdueANC.length },
    { id: 'child', label: 'Child health', icon: 'child', count: () => samCases.length },
    { id: 'epi', label: 'Immunization', icon: 'vaccine', count: () => dueImmunization.length },
    { id: 'fp', label: 'Family planning', icon: 'family' },
  ]},
  { group: 'Operations', items: [
    { id: 'medicines', label: 'Medicine store', icon: 'medicine', count: () => lowStock.length },
    { id: 'referrals', label: 'Referrals', icon: 'referral', count: () => pendingReferrals.length },
    { id: 'education', label: 'Health education', icon: 'education' },
    { id: 'staff', label: 'Workforce', icon: 'staff' },
  ]},
  { group: 'Reporting', items: [
    { id: 'reports', label: 'Reports & DHIS-2', icon: 'report' },
  ]},
];

export default function App() {
  const [user, setUser] = useState(null);
  const [route, setRoute] = useState({ id: 'dashboard', params: {} });
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState('Light');
  const [toasts, setToasts] = useState([]);
  const [search, setSearch] = useState('');

  const nav = useCallback((id, params = {}) => {
    setRoute({ id, params });
    document.querySelector('.main')?.scrollTo(0, 0);
  }, []);

  const toast = useCallback((t) => {
    const id = Date.now() + Math.random();
    setToasts((ts) => [...ts, { ...t, id }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 4200);
  }, []);

  // Ctrl/Cmd-K focuses the global search, as the header hint advertises.
  useEffect(() => {
    const h = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.querySelector('.header .search input')?.focus();
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  // A search term is only meaningful on the registry, so jump there.
  useEffect(() => {
    if (search && route.id !== 'patients') nav('patients');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  if (!user) return <Login onLogin={(u) => setUser(u)} />;

  const today = ATTENDANCE_SERIES[ATTENDANCE_SERIES.length - 1].value;
  const staff = STAFF.find((s) => s.role === user.role) || STAFF[0];
  const props = { nav, toast, route, search: route.id === 'patients' ? search : '' };

  const screen = {
    dashboard: <Dashboard {...props} />,
    clinic: <ClinicProfile {...props} />,
    patients: <Patients {...props} />,
    register: <Register {...props} />,
    opd: <OPD {...props} />,
    maternal: <Maternal {...props} />,
    child: <ChildHealth {...props} />,
    epi: <Immunization {...props} />,
    fp: <FamilyPlanning {...props} />,
    medicines: <Medicines {...props} />,
    referrals: <Referrals {...props} />,
    education: <Education {...props} />,
    staff: <Staff {...props} />,
    reports: <Reports {...props} />,
  }[route.id] || <Dashboard {...props} />;

  const wide = route.id === 'register';

  return (
    <div className={'app' + (collapsed ? ' collapsed' : '')} data-theme={theme.toLowerCase()}>
      {/* --------------------------------------------------------- brand */}
      <div className="brand">
        <span className="brand-mark"><Icon name="clinic" size={17} /></span>
        <div className="brand-text" style={{ minWidth: 0 }}>
          <div className="brand-name">CC<b>MS</b></div>
          <div className="brand-sub">{CLINIC.ward} · {CLINIC.district}</div>
        </div>
      </div>

      {/* -------------------------------------------------------- ticker */}
      <div className="ticker">
        <div className="ticker-label"><Icon name="alert" size={13} /> ALERTS</div>
        <div className="ticker-track">
          {[...ALERTS, ...ALERTS].map((a, i) => (
            <span className="tk-item" key={i}>
              <span className="tk-t">{a.label}</span>
              <span className={'tk-v ' + (a.tone === 'down' ? 'down' : a.tone === 'warn' ? 'warnc' : 'up')}>
                {a.value}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* -------------------------------------------------------- header */}
      <div className="header">
        <button className="icon-btn" onClick={() => setCollapsed((c) => !c)} aria-label="Toggle sidebar">
          <Icon name="menu" size={18} />
        </button>

        <div className="search">
          <Icon name="search" size={15} />
          <input placeholder="Search patients, health ID, village…" value={search}
            onChange={(e) => setSearch(e.target.value)} />
          <kbd>Ctrl K</kbd>
        </div>

        <div className="header-spacer" />

        <div className="stat-pill">
          <span className="k">Patients today</span>
          <span className="v num">{FMT.int(today)}</span>
        </div>
        <div className="stat-pill">
          <span className="k">Waiting</span>
          <span className="v num warnc">{waitingQueue.length}</span>
        </div>
        <div className="stat-pill">
          <span className="k">Stock alerts</span>
          <span className="v num down">{lowStock.length}</span>
        </div>

        <button className="icon-btn" aria-label="Notifications"
          onClick={() => toast({ title: 'Notifications', desc: `${overdueANC.length} overdue ANC · ${dueImmunization.length} immunization due`, tone: 'warn' })}>
          <Icon name="bell" size={18} />
          <span className="dotb" />
        </button>

        <button className="icon-btn" aria-label="Toggle theme"
          onClick={() => setTheme((t) => (t === 'Light' ? 'Dark' : 'Light'))}>
          <Icon name={theme === 'Light' ? 'moon' : 'sun'} size={18} />
        </button>

        <button className="icon-btn" aria-label="Settings"
          onClick={() => toast({ title: 'Settings', desc: 'Facility, sync and printer settings' })}>
          <Icon name="settings" size={18} />
        </button>

        <button className="user-chip" onClick={() => nav('staff')}>
          <span className="avatar">{staff.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
          <span className="uc-text" style={{ textAlign: 'left' }}>
            <span className="un" style={{ display: 'block' }}>{staff.name}</span>
            <span className="ur">{staff.role} · {CLINIC.code}</span>
          </span>
        </button>

        <button className="icon-btn" aria-label="Sign out" onClick={() => setUser(null)}>
          <Icon name="logout" size={18} />
        </button>
      </div>

      {/* ------------------------------------------------------- sidebar */}
      <nav className="sidebar">
        {NAV.map((g) => (
          <div className="nav-group" key={g.group}>
            <div className="nav-group-label">{g.group}</div>
            {g.items.map((item) => {
              const active = route.id === item.id
                || (item.id === 'patients' && route.id === 'register');
              const count = item.count ? item.count() : 0;
              return (
                <button key={item.id} className={'nav-item' + (active ? ' active' : '')}
                  onClick={() => nav(item.id)} title={item.label}>
                  <Icon name={item.icon} size={18} />
                  <span className="lbl">{item.label}</span>
                  {count > 0 && <span className="badge-count">{count}</span>}
                </button>
              );
            })}
          </div>
        ))}

        <div className="sidebar-foot">
          <div className="sf-k">Reporting period</div>
          <div className="sf-v">{FMT.month(TODAY)}</div>
          <div className="sf-k" style={{ marginTop: 10 }}>Last sync</div>
          <div className="sf-v">
            <span className="up">●</span> {FMT.date(TODAY)} 02:10
          </div>
        </div>
      </nav>

      {/* ---------------------------------------------------------- main */}
      <main className="main">
        <div className={wide ? 'page-wide' : ''} style={wide ? { minHeight: '100%' } : undefined}>
          {screen}
        </div>
      </main>

      <ToastHost toasts={toasts} />
    </div>
  );
}
