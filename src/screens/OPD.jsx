import React, { useMemo, useState } from 'react';
import FMT from '../data/fmt.js';
import { QUEUE, MEDICINES, TOP_DIAGNOSES, CLINIC, TODAY, STAFF } from '../data/mock.js';
import {
  Check, Empty, Field, Icon, Modal, NoteStrip, Panel, PageHead, PillRow,
  SelectInput, StatusBadge, SymTag, TextArea,
} from '../components/ui.jsx';

const COMPLAINTS = ['Fever', 'Cough', 'Diarrhoea', 'Vomiting', 'Abdominal pain', 'Skin rash',
  'Headache', 'Injury', 'Ear pain', 'Weakness'];

const OUTCOME_OPTS = [
  { value: 'Treated', label: 'Treat & dispense' },
  { value: 'Counselled', label: 'Counsel only' },
  { value: 'Referred', label: 'Refer out' },
];

export default function OPD({ nav, toast }) {
  const [queue, setQueue] = useState(QUEUE);
  const [activeToken, setActiveToken] = useState(QUEUE.find((q) => q.status === 'In Consultation')?.token || QUEUE[0].token);
  const [confirm, setConfirm] = useState(false);

  const active = queue.find((q) => q.token === activeToken);

  const [vitals, setVitals] = useState({ temp: '37.2', weight: '', pulse: '82', sys: '118', dia: '76', resp: '20' });
  const [complaints, setComplaints] = useState(['Fever']);
  const [duration, setDuration] = useState('2');
  const [diagnosis, setDiagnosis] = useState(TOP_DIAGNOSES[0].name);
  const [outcome, setOutcome] = useState('Treated');
  const [advice, setAdvice] = useState('');
  const [followUp, setFollowUp] = useState(true);
  const [lines, setLines] = useState([{ code: 'EDL-01', qty: 10 }]);

  const waiting = queue.filter((q) => q.status === 'Waiting');
  const completed = queue.filter((q) => q.status === 'Completed' || q.status === 'Referred');

  const dispensed = useMemo(
    () => lines.map((l) => ({ ...l, med: MEDICINES.find((m) => m.code === l.code) })).filter((l) => l.med),
    [lines]
  );

  function bumpVital(k, step, min, max, decimals = 0) {
    setVitals((v) => {
      const n = Math.min(max, Math.max(min, (Number(v[k]) || 0) + step));
      return { ...v, [k]: decimals ? n.toFixed(decimals) : String(Math.round(n)) };
    });
  }

  function complete() {
    setQueue((qs) => qs.map((q) => (q.token === activeToken
      ? { ...q, status: outcome === 'Referred' ? 'Referred' : 'Completed', outcome }
      : q)));
    setConfirm(false);
    toast({
      title: outcome === 'Referred' ? 'Patient referred' : 'Consultation recorded',
      desc: `${active.name} · ${active.token} · ${diagnosis}`,
      tone: outcome === 'Referred' ? 'warn' : 'ok',
    });
    const nextWaiting = queue.find((q) => q.status === 'Waiting' && q.token !== activeToken);
    if (nextWaiting) setActiveToken(nextWaiting.token);
    if (outcome === 'Referred') setTimeout(() => nav('referrals'), 400);
  }

  return (
    <div className="page">
      <PageHead
        title="Outpatient consultation"
        sub={`${FMT.date(TODAY)} · ${STAFF[0].name} (${STAFF[0].role}) · ${CLINIC.name}`}
      >
        <span className="chip"><Icon name="clock" size={13} /> {waiting.length} waiting</span>
        <span className="chip"><Icon name="check" size={13} /> {completed.length} completed</span>
        <button className="btn btn-primary" onClick={() => nav('register')}>
          <Icon name="plus" size={15} /> Add to queue
        </button>
      </PageHead>

      <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 400px', alignItems: 'start' }}>
        {/* ---------------------------------------------------------- queue */}
        <div className="grid" style={{ gap: 14 }}>
          <Panel title="Today's queue" sub={`${queue.length} tokens issued`} bodyless>
            {queue.length === 0 ? <Empty icon="patients">Queue is empty</Empty> : (
              <div className="dt-wrap">
                <table className="dt">
                  <thead>
                    <tr>
                      <th style={{ paddingLeft: 16 }}>Token · Patient</th>
                      <th className="l">Complaint</th>
                      <th>Arrived</th>
                      <th>Temp</th>
                      <th className="l">Triage</th>
                      <th className="l">Status</th>
                      <th style={{ paddingRight: 16 }} />
                    </tr>
                  </thead>
                  <tbody>
                    {queue.map((q) => (
                      <tr key={q.token} onClick={() => setActiveToken(q.token)}
                        style={q.token === activeToken ? { background: 'var(--accent-soft)' } : undefined}>
                        <td className="l" style={{ paddingLeft: 16 }}>
                          <div className="sym-cell">
                            <SymTag text={q.name} />
                            <div style={{ minWidth: 0 }}>
                              <div className="tk trunc">{q.name}</div>
                              <div className="ds mono">{q.token} · {FMT.age(q.ageMonths)} · {q.sex} · {q.village}</div>
                            </div>
                          </div>
                        </td>
                        <td className="l">{q.complaint}</td>
                        <td className="num">{q.arrived}</td>
                        <td className={'num ' + (q.temp >= 38 ? 'down' : '')}>{FMT.temp(q.temp)}</td>
                        <td className="l"><StatusBadge status={q.triage} dot={q.triage !== 'Routine'} /></td>
                        <td className="l"><StatusBadge status={q.status} /></td>
                        <td style={{ paddingRight: 16 }}>
                          {q.status === 'Waiting' && (
                            <span className="btn btn-sm btn-ghost">Call <Icon name="chevright" size={13} /></span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Panel title="Encounter summary" sub="Recorded today">
              <div className="depth-list">
                {['Treated', 'Counselled', 'Referred'].map((o) => {
                  const n = queue.filter((q) => q.outcome === o).length;
                  const max = Math.max(1, queue.length);
                  const tone = o === 'Referred' ? 'var(--down-bar)' : o === 'Counselled' ? 'var(--up-bar)' : 'var(--up-bar)';
                  return (
                    <div className="depth-row" key={o}>
                      <span className="fillbar" style={{ width: (n / max) * 100 + '%', background: tone }} />
                      <span>{o}</span>
                      <span>{n}</span>
                      <span className="faint">{FMT.rate((n / max) * 100)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="divider" />
              <NoteStrip tone="info" icon="info">
                All consultations, prescriptions and referrals are written to the electronic patient record and
                counted in the daily service report.
              </NoteStrip>
            </Panel>

            <Panel title="Standing clinical guidance" sub="National IMCI / EDL protocols">
              <ul style={{ listStyle: 'none', display: 'grid', gap: 9, fontSize: 12.5 }}>
                {[
                  'Diarrhoea in under-5: ORS + zinc for 10 days, no antibiotics unless dysentery.',
                  'Fast breathing in children: classify as pneumonia, give amoxicillin, review in 2 days.',
                  'Danger signs (convulsion, unable to drink, lethargy): refer immediately.',
                  'Pregnancy with severe anaemia or high BP: refer to UH&FWC or Upazila complex.',
                  'Antibiotics only per the Essential Drug List and national stewardship guidance.',
                ].map((t) => (
                  <li key={t} className="row" style={{ alignItems: 'flex-start', gap: 9 }}>
                    <Icon name="check" size={14} className="up" style={{ marginTop: 2, flex: 'none' }} />
                    <span className="dim">{t}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>

        {/* ------------------------------------------------ consultation ticket */}
        <Panel
          title={active ? 'Consultation · ' + active.token : 'Consultation'}
          sub={active ? `${active.name} · ${FMT.ageLong(active.ageMonths)} · ${active.sex === 'M' ? 'Male' : 'Female'}` : undefined}
          actions={active && <StatusBadge status={active.status} />}
          style={{ position: 'sticky', top: 0 }}
        >
          {!active ? <Empty icon="consult">Select a token from the queue</Empty> : (
            <>
              <div className="row" style={{ marginBottom: 14 }}>
                <SymTag text={active.name} size={42} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600 }} className="trunc">{active.name}</div>
                  <div className="faint mono" style={{ fontSize: 11.5 }}>{active.reg} · {active.village}</div>
                </div>
              </div>

              {/* vitals — compact numeric fields with steppers */}
              <div className="faint" style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8 }}>
                Vitals
              </div>
              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
                <Vital label="Temperature" unit="°C" value={vitals.temp}
                  onMinus={() => bumpVital('temp', -0.1, 34, 42, 1)} onPlus={() => bumpVital('temp', 0.1, 34, 42, 1)}
                  onChange={(v) => setVitals((s) => ({ ...s, temp: v }))} />
                <Vital label="Pulse" unit="bpm" value={vitals.pulse}
                  onMinus={() => bumpVital('pulse', -1, 30, 200)} onPlus={() => bumpVital('pulse', 1, 30, 200)}
                  onChange={(v) => setVitals((s) => ({ ...s, pulse: v }))} />
                <Vital label="BP systolic" unit="mmHg" value={vitals.sys}
                  onMinus={() => bumpVital('sys', -2, 60, 240)} onPlus={() => bumpVital('sys', 2, 60, 240)}
                  onChange={(v) => setVitals((s) => ({ ...s, sys: v }))} />
                <Vital label="BP diastolic" unit="mmHg" value={vitals.dia}
                  onMinus={() => bumpVital('dia', -2, 30, 160)} onPlus={() => bumpVital('dia', 2, 30, 160)}
                  onChange={(v) => setVitals((s) => ({ ...s, dia: v }))} />
              </div>

              {Number(vitals.sys) >= 140 || Number(vitals.dia) >= 90 ? (
                <NoteStrip tone="warn" icon="alert">
                  Raised blood pressure — recheck after 10 minutes of rest and enrol in the NCD register.
                </NoteStrip>
              ) : null}

              <div className="divider" />

              <Field label="Presenting complaint" req>
                <PillRow multi value={complaints} onChange={setComplaints} options={COMPLAINTS} />
              </Field>

              <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
                <Field label="Duration">
                  <div className="input-wrap">
                    <input value={duration} onChange={(e) => setDuration(e.target.value)} />
                    <span className="unit">days</span>
                  </div>
                </Field>
                <Field label="Outcome" req>
                  <SelectInput value={outcome} onChange={setOutcome} options={OUTCOME_OPTS} />
                </Field>
              </div>

              <Field label="Provisional diagnosis" req>
                <SelectInput value={diagnosis} onChange={setDiagnosis}
                  options={TOP_DIAGNOSES.map((d) => d.name)} />
              </Field>

              {outcome !== 'Referred' && (
                <>
                  <div className="faint" style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase', margin: '4px 0 8px' }}>
                    Medicines dispensed — free of cost
                  </div>
                  {lines.map((l, i) => (
                    <div key={i} style={{ marginBottom: 10 }}>
                      <div className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <SelectInput value={l.code}
                            onChange={(v) => setLines((s) => s.map((x, j) => (j === i ? { ...x, code: v } : x)))}
                            options={MEDICINES.map((m) => ({ value: m.code, label: m.name }))} />
                        </div>
                        <div style={{ width: 92 }}>
                          <div className="input-wrap">
                            <input value={l.qty} onChange={(e) => setLines((s) => s.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value) || 0 } : x)))} />
                          </div>
                        </div>
                        <button className="icon-btn" onClick={() => setLines((s) => s.filter((_, j) => j !== i))}
                          aria-label="Remove line" style={{ flex: 'none' }}>
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                      <div className="quick-qty">
                        {[5, 10, 15, 30].map((n) => (
                          <button key={n} onClick={() => setLines((s) => s.map((x, j) => (j === i ? { ...x, qty: n } : x)))}>
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button className="btn btn-sm btn-ghost btn-block" style={{ marginBottom: 12 }}
                    onClick={() => setLines((s) => [...s, { code: 'EDL-02', qty: 5 }])}>
                    <Icon name="plus" size={14} /> Add medicine
                  </button>
                </>
              )}

              <Field label="Advice & counselling">
                <TextArea value={advice} onChange={setAdvice} rows={2}
                  placeholder="Fluids, danger signs, hygiene advice…" />
              </Field>

              <Check on={followUp} onChange={setFollowUp}>Schedule a follow-up in 3 days</Check>

              <div className="order-value-box" style={{ marginTop: 12 }}>
                <div className="ov-row"><span className="k">Vitals</span>
                  <span className="v">{FMT.temp(Number(vitals.temp))} · {FMT.bp(vitals.sys, vitals.dia)}</span></div>
                <div className="ov-row"><span className="k">Complaints</span>
                  <span className="v">{complaints.length ? complaints.join(', ') : '—'}</span></div>
                <div className="ov-row"><span className="k">Diagnosis</span><span className="v">{diagnosis}</span></div>
                <div className="ov-row"><span className="k">Medicines</span>
                  <span className="v">{outcome === 'Referred' ? '—' : dispensed.length + ' item(s)'}</span></div>
                <div className="ov-row total"><span className="k">Outcome</span><span className="v">{outcome}</span></div>
              </div>

              <button className="btn btn-primary btn-lg btn-block" onClick={() => setConfirm(true)}>
                <Icon name="check" size={16} /> Complete consultation
              </button>
            </>
          )}
        </Panel>
      </div>

      {confirm && active && (
        <Modal
          title="Confirm consultation record"
          icon={outcome === 'Referred' ? 'referral' : 'check'}
          iconTone={outcome === 'Referred' ? 'warn' : 'ok'}
          onClose={() => setConfirm(false)}
          foot={
            <>
              <button className="btn btn-ghost btn-block" onClick={() => setConfirm(false)}>Cancel</button>
              <button className="btn btn-primary btn-block" onClick={complete}>
                <Icon name="check" size={15} /> Confirm & save
              </button>
            </>
          }
        >
          <p className="dim" style={{ fontSize: 13, marginBottom: 14 }}>
            This writes a permanent entry to {active.name}&rsquo;s electronic record, deducts the dispensed
            quantities from clinic stock and adds the encounter to today&rsquo;s service report.
          </p>
          <div className="order-value-box">
            <div className="ov-row"><span className="k">Patient</span><span className="v">{active.name}</span></div>
            <div className="ov-row"><span className="k">Token</span><span className="v">{active.token}</span></div>
            <div className="ov-row"><span className="k">Diagnosis</span><span className="v">{diagnosis}</span></div>
            {outcome !== 'Referred' && dispensed.map((d) => (
              <div className="ov-row" key={d.code}>
                <span className="k">{d.med.name}</span>
                <span className="v">{d.qty} {d.med.unit}</span>
              </div>
            ))}
            <div className="ov-row total"><span className="k">Outcome</span><span className="v">{outcome}</span></div>
          </div>
          {outcome === 'Referred' && (
            <NoteStrip tone="warn" icon="alert">
              A referral slip will be generated and the case added to the referral register for follow-up.
            </NoteStrip>
          )}
        </Modal>
      )}
    </div>
  );
}

function Vital({ label, unit, value, onMinus, onPlus, onChange }) {
  return (
    <div className="field">
      <label>{label}</label>
      <div className="input-wrap">
        <button className="stepper-btn" onClick={onMinus} type="button" aria-label={'Decrease ' + label}>−</button>
        <input value={value} onChange={(e) => onChange(e.target.value)} />
        <span className="unit">{unit}</span>
        <button className="stepper-btn plus" onClick={onPlus} type="button" aria-label={'Increase ' + label}>+</button>
      </div>
    </div>
  );
}
