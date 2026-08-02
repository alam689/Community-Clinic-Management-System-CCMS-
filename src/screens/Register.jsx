import React, { useState } from 'react';
import FMT from '../data/fmt.js';
import { CLINIC, TODAY } from '../data/mock.js';
import {
  Check, Field, Icon, NoteStrip, PillRow, SelectInput, Stepper, TextArea,
  TextInput, Timeline,
} from '../components/ui.jsx';

const STEPS = ['Identity', 'Address & contact', 'Health profile', 'Confirm'];

const BLANK = {
  name: '', sex: 'F', dob: '', ageValue: '', ageUnit: 'years', nid: '', birthCert: '',
  guardian: '', relation: 'Mother',
  village: CLINIC.catchmentVillages[0], holding: '', ward: CLINIC.ward, union: CLINIC.union,
  phone: '', altPhone: '',
  blood: '', pregnant: false, disability: false, chronic: [],
  allergy: '', notes: '', consent: false, programmes: [],
};

export default function Register({ nav, toast }) {
  const [step, setStep] = useState(0);
  const [f, setF] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);

  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));

  function validate(s) {
    const e = {};
    if (s === 0) {
      if (!f.name.trim()) e.name = 'Patient name is required';
      if (!f.ageValue) e.ageValue = 'Age is required when date of birth is unknown';
    }
    if (s === 1) {
      // Bangladeshi mobile numbers are 11 digits: 01 + operator digit + 8 more,
      // usually written 01712-345678. The hyphen is optional.
      if (!/^01\d{3}-?\d{6}$/.test(f.phone.replace(/\s/g, ''))) e.phone = 'Enter a valid Bangladeshi mobile number (01XXX-XXXXXX)';
    }
    if (s === 3 && !f.consent) e.consent = 'Consent is required before the record can be created';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (!validate(step)) return;
    if (step < STEPS.length - 1) { setStep(step + 1); window.scrollTo?.(0, 0); return; }
    const reg = 'CC0417-' + String(1086 + Math.floor(Math.random() * 800));
    const hid = String(Math.floor(1000000000 + Math.random() * 8999999999));
    setDone({ reg, hid });
    toast({ title: 'Patient registered', desc: `${f.name} · ${reg}` });
  }

  if (done) return <Success f={f} done={done} nav={nav} onAnother={() => { setF(BLANK); setStep(0); setDone(null); }} />;

  const ageMonths = f.ageUnit === 'years' ? Number(f.ageValue || 0) * 12 : Number(f.ageValue || 0);

  return (
    <div className="reg-full">
      <div className="reg-topbar">
        <button onClick={() => nav('patients')} className="row" style={{ gap: 7 }}>
          <Icon name="arrowleft" size={16} /> Registry
        </button>
        <div style={{ width: 1, height: 22, background: 'var(--rail-border)' }} />
        <div>
          <div className="rt-title">New patient registration</div>
          <div className="rt-sub">{CLINIC.name} · {CLINIC.code}</div>
        </div>
        <div className="spacer" />
        <span className="rt-sub">{FMT.date(TODAY)}</span>
      </div>

      <div className="reg-full-inner">
        <Stepper steps={STEPS} current={step} />

        {step === 0 && (
          <div className="reg-sec-card">
            <div className="reg-sec-head">Patient identity</div>
            <div className="reg-sec-sub">
              Records are pushed to the MIS central database, so name spelling and identifiers must match the
              national ID or birth registration certificate.
            </div>
            <div className="reg-grid">
              <Field label="Full name" req error={errors.name} className="full">
                <TextInput value={f.name} onChange={set('name')} placeholder="As printed on NID / birth certificate" icon="user" bad={!!errors.name} />
              </Field>

              <Field label="Sex" req>
                <div className="ticket-side three">
                  {['F', 'M', 'Other'].map((s) => (
                    <button key={s} type="button" onClick={() => set('sex')(s)}
                      className={f.sex === s ? (s === 'F' ? 'buy-on' : s === 'M' ? 'sell-on' : 'warn-on') : ''}>
                      {s === 'F' ? 'Female' : s === 'M' ? 'Male' : 'Other'}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Date of birth" hint="Leave blank if unknown and record age below">
                <TextInput type="date" value={f.dob} onChange={set('dob')} />
              </Field>

              <Field label="Age" req error={errors.ageValue}>
                <div className="row" style={{ gap: 8 }}>
                  <div style={{ flex: 1 }}>
                    <TextInput value={f.ageValue} onChange={set('ageValue')} placeholder="0" numeric bad={!!errors.ageValue} />
                  </div>
                  <div style={{ width: 120 }}>
                    <SelectInput value={f.ageUnit} onChange={set('ageUnit')} options={['years', 'months', 'days']} />
                  </div>
                </div>
              </Field>

              <Field label={ageMonths < 216 ? 'Birth registration no' : 'National ID (NID)'}
                hint="Optional — capture when the document is available">
                <TextInput value={ageMonths < 216 ? f.birthCert : f.nid}
                  onChange={ageMonths < 216 ? set('birthCert') : set('nid')}
                  placeholder={ageMonths < 216 ? '17-digit BRN' : '10 or 17-digit NID'} numeric />
              </Field>

              {ageMonths < 216 && (
                <>
                  <Field label="Guardian name" req={ageMonths < 216}>
                    <TextInput value={f.guardian} onChange={set('guardian')} placeholder="Parent or legal guardian" icon="user" />
                  </Field>
                  <Field label="Relationship">
                    <SelectInput value={f.relation} onChange={set('relation')}
                      options={['Mother', 'Father', 'Grandparent', 'Other guardian']} />
                  </Field>
                </>
              )}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="reg-sec-card">
            <div className="reg-sec-head">Address & contact</div>
            <div className="reg-sec-sub">
              Catchment is limited to {CLINIC.ward} of {CLINIC.union}. Residents outside the catchment can still be
              treated but are recorded as out-of-area.
            </div>
            <div className="reg-grid">
              <Field label="Village / para" req>
                <SelectInput value={f.village} onChange={set('village')}
                  options={[...CLINIC.catchmentVillages, 'Outside catchment']} />
              </Field>
              <Field label="Holding / house no">
                <TextInput value={f.holding} onChange={set('holding')} placeholder="e.g. 142/B" />
              </Field>
              <Field label="Ward"><TextInput value={f.ward} onChange={set('ward')} /></Field>
              <Field label="Union"><TextInput value={f.union} onChange={set('union')} /></Field>

              <Field label="Mobile number" req error={errors.phone}
                hint="Used for EPI, ANC and follow-up SMS reminders">
                <TextInput value={f.phone} onChange={set('phone')} placeholder="01XXX-XXXXXX" icon="phone" bad={!!errors.phone} />
              </Field>
              <Field label="Alternate contact">
                <TextInput value={f.altPhone} onChange={set('altPhone')} placeholder="Optional" icon="phone" />
              </Field>

              <div className="full">
                <NoteStrip tone="info" icon="pin">
                  Upazila: {CLINIC.upazila} · District: {CLINIC.district} · Division: {CLINIC.division}.
                  These are inherited from the clinic profile and cannot be edited here.
                </NoteStrip>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="reg-sec-card">
            <div className="reg-sec-head">Health profile</div>
            <div className="reg-sec-sub">
              Determines which service registers the patient is enrolled in and which reminders they receive.
            </div>
            <div className="reg-grid">
              <Field label="Blood group">
                <SelectInput value={f.blood} onChange={set('blood')}
                  options={['', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((v) => ({ value: v, label: v || 'Not known' }))} />
              </Field>
              <Field label="Known allergies">
                <TextInput value={f.allergy} onChange={set('allergy')} placeholder="e.g. penicillin" />
              </Field>

              <Field label="Chronic conditions" className="full">
                <PillRow multi value={f.chronic} onChange={set('chronic')}
                  options={['Hypertension', 'Diabetes', 'Asthma', 'Heart disease', 'Tuberculosis (past)', 'None']} />
              </Field>

              <Field label="Enrol in service registers" className="full"
                hint="The system suggests registers based on age and sex; adjust as needed.">
                <PillRow multi value={f.programmes} onChange={set('programmes')}
                  options={['General OPD', 'ANC / maternal', 'Child health & IMCI', 'Immunization (EPI)', 'Family planning', 'NCD follow-up']} />
              </Field>

              <div className="full" style={{ marginBottom: 12 }}>
                {f.sex === 'F' && ageMonths >= 180 && ageMonths <= 540 && (
                  <Check on={f.pregnant} onChange={set('pregnant')}>Currently pregnant — open an ANC record</Check>
                )}
                <Check on={f.disability} onChange={set('disability')}>Person with disability</Check>
              </div>

              <Field label="Clinical notes" className="full">
                <TextArea value={f.notes} onChange={set('notes')} rows={3}
                  placeholder="Anything the CHCP should see at the next visit" />
              </Field>
            </div>
          </div>
        )}

        {step === 3 && (
          <>
            <div className="reg-sec-card">
              <div className="reg-sec-head">Review before submitting</div>
              <div className="reg-sec-sub">Check every field — corrections after submission require an MIS amendment request.</div>

              <div className="order-value-box">
                <div className="ov-row"><span className="k">Name</span><span className="v">{f.name || '—'}</span></div>
                <div className="ov-row"><span className="k">Sex · Age</span>
                  <span className="v">{f.sex === 'F' ? 'Female' : f.sex === 'M' ? 'Male' : 'Other'} · {f.ageValue ? `${f.ageValue} ${f.ageUnit}` : '—'}</span></div>
                <div className="ov-row"><span className="k">Guardian</span><span className="v">{f.guardian || '—'}</span></div>
                <div className="ov-row"><span className="k">Address</span>
                  <span className="v">{[f.holding, f.village, f.ward].filter(Boolean).join(', ')}</span></div>
                <div className="ov-row"><span className="k">Mobile</span><span className="v">{f.phone || '—'}</span></div>
                <div className="ov-row"><span className="k">Blood group</span><span className="v">{f.blood || '—'}</span></div>
                <div className="ov-row"><span className="k">Chronic conditions</span>
                  <span className="v">{f.chronic.length ? f.chronic.join(', ') : 'None recorded'}</span></div>
                <div className="ov-row total">
                  <span className="k">Service registers</span>
                  <span className="v">{f.programmes.length || 1}</span>
                </div>
              </div>

              <NoteStrip tone="warn" icon="alert">
                Submitting creates a permanent record in the MIS central database and issues a health ID.
                This action cannot be undone from the clinic terminal.
              </NoteStrip>

              <div style={{ marginTop: 14 }}>
                <Check on={f.consent} onChange={set('consent')}>
                  The patient (or guardian) consented to their health data being recorded and shared within the
                  government health system.
                </Check>
                {errors.consent && <div className="rf-err">{errors.consent}</div>}
              </div>
            </div>
          </>
        )}

        <div className="reg-actions">
          {step > 0 && (
            <button className="btn btn-ghost" onClick={() => setStep(step - 1)}>
              <Icon name="arrowleft" size={15} /> Back
            </button>
          )}
          <div className="spacer" />
          <button className="btn btn-ghost" onClick={() => nav('patients')}>Cancel</button>
          <button className="btn btn-primary" onClick={next}>
            {step === STEPS.length - 1 ? <>Create record <Icon name="check" size={15} /></> : <>Continue <Icon name="arrowright" size={15} /></>}
          </button>
        </div>
      </div>
    </div>
  );
}

function Success({ f, done, nav, onAnother }) {
  return (
    <div className="reg-full">
      <div className="reg-topbar">
        <div className="rt-title">Registration complete</div>
        <div className="spacer" />
        <button onClick={() => nav('patients')}>Close</button>
      </div>
      <div className="reg-full-inner" style={{ maxWidth: 560, textAlign: 'center' }}>
        <div className="success-badge ok"><Icon name="check" size={32} /></div>
        <h2 style={{ fontSize: 23, fontWeight: 600, letterSpacing: -0.4 }}>{f.name} is registered</h2>
        <p className="dim" style={{ fontSize: 13.5, marginTop: 8 }}>
          The record has been created locally and queued for the next MIS central database sync.
          Print the patient card before they leave the clinic.
        </p>

        <div className="ref-box" style={{ textAlign: 'left' }}>
          <div className="k">Registration number</div>
          <div className="v">{done.reg}</div>
          <div className="divider" />
          <div className="k">Health ID</div>
          <div className="v" style={{ fontSize: 17 }}>{done.hid}</div>
        </div>

        <Timeline rows={[
          { title: 'Record created at clinic terminal', sub: 'Stored offline-first', state: 'done' },
          { title: 'Health ID issued', sub: done.hid, state: 'done' },
          { title: 'Queued for MIS central sync', sub: 'Next scheduled sync tonight', state: 'active' },
          { title: 'Reflected in DHIS-2 monthly report', sub: 'On submission of the July 2026 return' },
        ]} />

        <div className="row" style={{ gap: 10, marginTop: 8 }}>
          <button className="btn btn-block" onClick={onAnother}><Icon name="plus" size={15} /> Register another</button>
          <button className="btn btn-primary btn-block" onClick={() => nav('patients')}>
            <Icon name="patients" size={15} /> Open registry
          </button>
        </div>
      </div>
    </div>
  );
}
