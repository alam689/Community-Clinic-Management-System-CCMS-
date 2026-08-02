import React, { useMemo, useState } from 'react';
import FMT from '../data/fmt.js';
import {
  ATTENDANCE_SERIES, CLINIC, PATIENTS, SERVICE_MIX, TOP_DIAGNOSES, TODAY,
  lowStock, overdueANC, dueImmunization, samCases, pendingReferrals,
  waitingQueue, QUEUE, EPI_SESSIONS, SURVEILLANCE, ANC_REGISTER, EPI_REGISTER,
} from '../data/mock.js';
import {
  AreaChart, Delta, Empty, GaugeRow, Icon, KV, NoteStrip, Panel, PageHead,
  Seg, StatCard, StatusBadge, SymTag,
} from '../components/ui.jsx';

export default function Dashboard({ nav, toast }) {
  const [span, setSpan] = useState('30D');

  const series = useMemo(() => {
    const n = span === '7D' ? 7 : span === '14D' ? 14 : 30;
    return ATTENDANCE_SERIES.slice(-n);
  }, [span]);

  const today = ATTENDANCE_SERIES[ATTENDANCE_SERIES.length - 1].value;
  const yesterday = ATTENDANCE_SERIES[ATTENDANCE_SERIES.length - 2].value;
  const deltaPct = ((today - yesterday) / yesterday) * 100;
  const avg = series.reduce((s, d) => s + d.value, 0) / series.length;
  const lo = Math.min(...series.map((d) => d.value));
  const hi = Math.max(...series.map((d) => d.value));
  const pos = ((today - lo) / (hi - lo || 1)) * 100;

  const monthTotal = SERVICE_MIX.reduce((s, m) => s + m.value, 0);

  return (
    <div className="page">
      <PageHead
        title="Clinic dashboard"
        sub={`${CLINIC.name} · ${CLINIC.ward}, ${CLINIC.union} · ${FMT.date(TODAY)}`}
      >
        <button className="btn btn-ghost" onClick={() => toast({ title: 'Data refreshed', desc: 'Synced with MIS central database' })}>
          <Icon name="refresh" size={15} /> Sync
        </button>
        <button className="btn btn-primary" onClick={() => nav('register')}>
          <Icon name="plus" size={15} /> Register patient
        </button>
      </PageHead>

      {/* ---- headline counters ---- */}
      <div className="grid rsp-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        <StatCard
          label="Patients today" value={FMT.int(today)} icon="patients" tone="accent"
          sub={<><Delta pct={deltaPct} size={12} /> <span className="faint">vs yesterday</span></>}
          onClick={() => nav('opd')}
        />
        <StatCard
          label="Waiting in queue" value={FMT.int(waitingQueue.length)} icon="clock" tone="warn"
          sub={<span className="dim">{QUEUE.filter((q) => q.status === 'Completed').length} completed · {QUEUE.length} tokens issued</span>}
          onClick={() => nav('opd')}
        />
        <StatCard
          label="Immunization due" value={FMT.int(dueImmunization.length)} icon="vaccine" tone="warn"
          sub={<span className="dim">Next session {FMT.relDays(FMT.daysFrom(EPI_SESSIONS[0].date, TODAY))}</span>}
          onClick={() => nav('epi')}
        />
        <StatCard
          label="Items below reorder" value={FMT.int(lowStock.length)} icon="store"
          tone={lowStock.length ? 'down' : 'up'}
          sub={<span className="dim">of 22 essential medicines</span>}
          onClick={() => nav('medicines')}
        />
      </div>

      {/* ---- hero + supporting rail ---- */}
      <div className="grid rsp-2" style={{ gridTemplateColumns: '1.6fr 1fr', marginBottom: 14, alignItems: 'start' }}>
        <Panel
          title="Daily patient attendance"
          sub="Outpatient footfall recorded at the clinic"
          actions={<Seg options={['7D', '14D', '30D']} value={span} onChange={setSpan} />}
        >
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, marginBottom: 6 }}>
            <span className="q-last">{today}</span>
            <div style={{ paddingBottom: 3 }}>
              <Delta pct={deltaPct} abs={today - yesterday} showAbs size={13} />
              <div className="faint" style={{ fontSize: 11.5 }}>patients seen today</div>
            </div>
            <div className="spacer" />
            <div style={{ textAlign: 'right' }}>
              <div className="faint" style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                {span} average
              </div>
              <div className="num" style={{ fontSize: 17, fontWeight: 600 }}>{FMT.n(avg, 1)}</div>
            </div>
          </div>

          <AreaChart data={series} height={216} tone={deltaPct >= 0 ? 'up' : 'down'} refValue={avg} />

          <div className="range" style={{ marginTop: 10 }}>
            <span>{lo}</span>
            <span className="bar">
              <span className="fill" style={{ width: '100%' }} />
              <span className="dot" style={{ left: pos + '%' }} />
            </span>
            <span>{hi}</span>
          </div>
          <div className="faint" style={{ fontSize: 11, marginTop: 6 }}>
            Period low / high. Dashed line marks the {span} average.
          </div>
        </Panel>

        <div className="grid" style={{ gap: 14 }}>
          <Panel title="Service mix" sub={`${FMT.int(monthTotal)} services this month`}>
            {SERVICE_MIX.map((m) => (
              <GaugeRow key={m.key} label={m.key} value={m.value} max={monthTotal}
                tone={m.tone} display={FMT.int(m.value)} />
            ))}
            <div className="divider" />
            <div className="legend">
              <span><i style={{ background: 'var(--accent)' }} /> General</span>
              <span><i style={{ background: 'var(--up)' }} /> Maternal</span>
              <span><i style={{ background: 'var(--warn)' }} /> Child</span>
              <span><i style={{ background: 'var(--flat)' }} /> Family planning</span>
            </div>
          </Panel>

          <Panel title="Clinic snapshot" bodyless>
            <div className="kv-grid">
              <KV k="Population served" v={FMT.int(CLINIC.populationServed)} />
              <KV k="Households" v={FMT.int(CLINIC.households)} />
              <KV k="Registered patients" v={FMT.int(PATIENTS.length)} />
              <KV k="Villages covered" v={CLINIC.catchmentVillages.length} />
              <KV k="Pregnancies tracked" v={ANC_REGISTER.length} />
              <KV k="Children under EPI" v={EPI_REGISTER.length} />
              <KV k="EPI centre" v={<span className="up">Active</span>} />
              <KV k="Normal delivery" v={<span className="up">Available</span>} />
            </div>
          </Panel>
        </div>
      </div>

      {/* ---- action queues ---- */}
      <div className="grid rsp-3" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 14 }}>
        <Panel title="Top diagnoses" sub="Rolling 30 days" bodyless>
          <div className="dt-wrap">
            <table className="dt dense">
              <thead>
                <tr>
                  <th style={{ paddingLeft: 16 }}>Condition</th>
                  <th>Cases</th>
                  <th style={{ paddingRight: 16 }}>Change</th>
                </tr>
              </thead>
              <tbody>
                {TOP_DIAGNOSES.slice(0, 8).map((d) => {
                  const pct = ((d.count - d.prev) / d.prev) * 100;
                  return (
                    <tr key={d.code} onClick={() => nav('opd')}>
                      <td className="l" style={{ paddingLeft: 16 }}>
                        <div className="sym-cell">
                          <span className="sym-tag" style={{ width: 24, height: 24, fontSize: 9 }}>{d.code}</span>
                          <span className="trunc">{d.name}</span>
                        </div>
                      </td>
                      <td className="num">{FMT.int(d.count)}</td>
                      <td style={{ paddingRight: 16 }}><Delta pct={pct} size={12} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Needs follow-up" sub="Cases flagged by the system">
          <FollowRow icon="maternal" tone="down" label="Overdue ANC visits"
            value={overdueANC.length} onClick={() => nav('maternal')} />
          <FollowRow icon="vaccine" tone="warn" label="Children with missed doses"
            value={dueImmunization.length} onClick={() => nav('epi')} />
          <FollowRow icon="child" tone="down" label="Severe acute malnutrition"
            value={samCases.length} onClick={() => nav('child')} />
          <FollowRow icon="referral" tone="warn" label="Referrals awaiting outcome"
            value={pendingReferrals.length} onClick={() => nav('referrals')} />
          <FollowRow icon="store" tone="down" label="Medicines below reorder"
            value={lowStock.length} onClick={() => nav('medicines')} />
          <div className="divider" />
          <NoteStrip tone="warn" icon="alert">
            Monthly DHIS-2 submission for July 2026 is still a draft. Due in 3 days.
          </NoteStrip>
        </Panel>

        <Panel title="Disease surveillance" sub="Cases this epidemiological week" bodyless>
          <div className="dt-wrap">
            <table className="dt dense">
              <thead>
                <tr>
                  <th style={{ paddingLeft: 16 }}>Condition</th>
                  <th>This wk</th>
                  <th>Last wk</th>
                  <th style={{ paddingRight: 16 }}>Threshold</th>
                </tr>
              </thead>
              <tbody>
                {SURVEILLANCE.map((s) => {
                  const breach = s.week >= s.threshold;
                  return (
                    <tr key={s.disease} onClick={() => nav('education')}>
                      <td className="l" style={{ paddingLeft: 16 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                          <Icon name={s.trend === 'up' ? 'arrowup' : s.trend === 'down' ? 'arrowdown' : 'dot'}
                            size={12} className={s.trend === 'up' ? 'down' : s.trend === 'down' ? 'up' : 'faint'} />
                          {s.disease}
                        </span>
                      </td>
                      <td className={'num ' + (breach ? 'down' : '')} style={{ fontWeight: breach ? 600 : 400 }}>
                        {s.week}
                      </td>
                      <td className="num faint">{s.prevWeek}</td>
                      <td className="num faint" style={{ paddingRight: 16 }}>{s.threshold}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="panel-body" style={{ paddingTop: 10 }}>
            <NoteStrip tone="risk" icon="alert">
              Dengue has crossed the ward alert threshold. Notify the Upazila Health Complex and start source reduction.
            </NoteStrip>
          </div>
        </Panel>
      </div>

      {/* ---- today's queue preview ---- */}
      <Panel
        title="Today's outpatient queue"
        sub={`${waitingQueue.length} waiting · ${QUEUE.length} tokens issued`}
        actions={<button className="btn btn-sm btn-ghost" onClick={() => nav('opd')}>Open OPD <Icon name="chevright" size={14} /></button>}
        bodyless
      >
        {QUEUE.length === 0 ? <Empty icon="patients">No patients registered today</Empty> : (
          <div className="dt-wrap">
            <table className="dt">
              <thead>
                <tr>
                  <th style={{ paddingLeft: 16 }}>Token · Patient</th>
                  <th className="l">Village</th>
                  <th className="l">Complaint</th>
                  <th>Arrived</th>
                  <th>Temp</th>
                  <th className="l">Triage</th>
                  <th className="l" style={{ paddingRight: 16 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {QUEUE.slice(0, 7).map((q) => (
                  <tr key={q.token} onClick={() => nav('opd')}>
                    <td className="l" style={{ paddingLeft: 16 }}>
                      <div className="sym-cell">
                        <SymTag text={q.name} />
                        <div style={{ minWidth: 0 }}>
                          <div className="tk trunc">{q.name}</div>
                          <div className="ds mono">{q.token} · {FMT.age(q.ageMonths)} · {q.sex}</div>
                        </div>
                      </div>
                    </td>
                    <td className="l dim">{q.village}</td>
                    <td className="l">{q.complaint}</td>
                    <td className="num">{q.arrived}</td>
                    <td className={'num ' + (q.temp >= 38 ? 'down' : '')}>{FMT.temp(q.temp)}</td>
                    <td className="l"><StatusBadge status={q.triage} dot={q.triage !== 'Routine'} /></td>
                    <td className="l" style={{ paddingRight: 16 }}><StatusBadge status={q.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

function FollowRow({ icon, tone, label, value, onClick }) {
  const color = tone === 'down' ? 'var(--down)' : tone === 'warn' ? 'var(--warn)' : 'var(--accent)';
  const bg = tone === 'down' ? 'var(--down-bg)' : tone === 'warn' ? 'var(--warn-bg)' : 'var(--accent-soft)';
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 11, width: '100%', textAlign: 'left',
      padding: '9px 0', borderBottom: '1px solid var(--border-soft)',
    }}>
      <span className="stat-ic" style={{ background: bg, color }}><Icon name={icon} size={15} /></span>
      <span style={{ fontSize: 13 }} className="trunc">{label}</span>
      <span className="spacer" />
      <span className="num" style={{ fontSize: 15, fontWeight: 600, color: value ? color : 'var(--text-faint)' }}>
        {value}
      </span>
      <Icon name="chevright" size={14} className="faint" />
    </button>
  );
}
