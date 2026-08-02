import React, { useState } from 'react';
import { CLINIC, NATIONAL } from '../data/mock.js';
import { Icon, SelectInput } from '../components/ui.jsx';

const ROLES = [
  { value: 'CHCP', label: 'Community Health Care Provider (CHCP)' },
  { value: 'HA', label: 'Health Assistant (HA)' },
  { value: 'FWA', label: 'Family Welfare Assistant (FWA)' },
  { value: 'SUP', label: 'Upazila supervisor (read only)' },
];

export default function Login({ onLogin }) {
  const [role, setRole] = useState('CHCP');
  const [id, setId] = useState('CHCP-0417');
  const [pin, setPin] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function submit(e) {
    e.preventDefault();
    if (!id.trim() || pin.length < 4) {
      setError('Enter your staff ID and a PIN of at least 4 digits.');
      return;
    }
    setError('');
    setBusy(true);
    setTimeout(() => onLogin({ role, id }), 400);
  }

  return (
    <div className="login-wrap">
      <div className="login-brand">
        <div className="login-brand-top">
          <span className="brand-mark" style={{ width: 34, height: 34 }}>
            <Icon name="clinic" size={19} />
          </span>
          <div>
            <div className="brand-name" style={{ fontSize: 16 }}>CC<b>MS</b></div>
            <div className="brand-sub">Community Clinic MIS</div>
          </div>
        </div>

        <div className="login-hero">
          <h1>Primary healthcare, at the doorstep of every ward.</h1>
          <p>
            One terminal for outpatient care, maternal and child health, immunization, family planning,
            free essential medicines and the monthly DHIS-2 return.
          </p>

          <div className="login-facts">
            <div className="login-fact">
              <div className="fv">14,460</div>
              <div className="fk">Clinics nationally</div>
            </div>
            <div className="login-fact">
              <div className="fv">6–12k</div>
              <div className="fk">People per clinic</div>
            </div>
            <div className="login-fact">
              <div className="fv">{NATIONAL.essentialMedicines}</div>
              <div className="fk">Free medicines</div>
            </div>
          </div>
        </div>

        <div className="login-foot">
          {NATIONAL.authority} · Directorate General of Health Services<br />
          Operating under the Public–Private Partnership model since {NATIONAL.since}.
        </div>
      </div>

      <div className="login-panel">
        <form className="login-card" onSubmit={submit}>
          <h2>Sign in to the clinic terminal</h2>
          <p className="dim" style={{ fontSize: 13, marginTop: 7, marginBottom: 22 }}>
            {CLINIC.name} · {CLINIC.code}
          </p>

          {error && (
            <div className="login-error">
              <Icon name="alert" size={15} /> {error}
            </div>
          )}

          <div className="rf">
            <label>Role</label>
            <SelectInput value={role} onChange={(v) => {
              setRole(v);
              setId(v === 'CHCP' ? 'CHCP-0417' : v === 'HA' ? 'HA-0417' : v === 'FWA' ? 'FWA-0417' : 'SUP-BAR-01');
            }} options={ROLES} />
          </div>

          <div className="rf">
            <label>Staff ID</label>
            <div className="login-input">
              <Icon name="user" size={16} className="faint" />
              <input value={id} onChange={(e) => setId(e.target.value)} placeholder="e.g. CHCP-0417" autoComplete="username" />
            </div>
          </div>

          <div className="rf">
            <label>PIN</label>
            <div className="login-input">
              <Icon name="lock" size={16} className="faint" />
              <input type={show ? 'text' : 'password'} value={pin} onChange={(e) => setPin(e.target.value)}
                placeholder="••••••" autoComplete="current-password" />
              <button type="button" className="icon-btn" style={{ width: 28, height: 28 }}
                onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide PIN' : 'Show PIN'}>
                <Icon name="eye" size={15} />
              </button>
            </div>
          </div>

          <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy} style={{ marginTop: 6 }}>
            {busy ? 'Signing in…' : <>Sign in <Icon name="arrowright" size={16} /></>}
          </button>

          <div className="login-sep">OFFLINE-FIRST TERMINAL</div>

          <div className="note-strip info">
            <Icon name="info" size={15} />
            <div>
              Records are stored locally and synced to the MIS central database when connectivity returns.
              This is a demonstration build — any staff ID with a 4-digit PIN will sign in.
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
