import React, { useState } from 'react';
import FMT from '../data/fmt.js';
import { EDU_SESSIONS, CAMPAIGNS, SURVEILLANCE, CLINIC, TODAY } from '../data/mock.js';
import {
  Empty, GaugeRow, Icon, Modal, NoteStrip, PageHead, Panel, PillRow, Seg,
  SelectInput, StatCard, StatusBadge, TextInput, Field,
} from '../components/ui.jsx';

const TOPICS = [
  { t: 'Personal hygiene', i: 'drop' },
  { t: 'Nutrition', i: 'child' },
  { t: 'Safe drinking water', i: 'water' },
  { t: 'Sanitation', i: 'shield' },
  { t: 'Breastfeeding', i: 'maternal' },
  { t: 'Family planning', i: 'family' },
  { t: 'Adolescent health', i: 'patients' },
  { t: 'NCD prevention', i: 'activity' },
  { t: 'Mental health awareness', i: 'heart' },
];

export default function Education({ nav, toast }) {
  const [tab, setTab] = useState('Sessions');
  const [plan, setPlan] = useState(false);
  const [form, setForm] = useState({ topic: 'Safe drinking water & sanitation', village: CLINIC.catchmentVillages[0], target: '40', audience: ['Households'] });

  const completed = EDU_SESSIONS.filter((s) => s.status === 'Completed');
  const reached = completed.reduce((s, x) => s + (x.attended || 0), 0);
  const planned = EDU_SESSIONS.filter((s) => s.status === 'Planned');
  const attendanceRate = completed.length
    ? (reached / completed.reduce((s, x) => s + x.target, 0)) * 100
    : 0;

  return (
    <div className="page">
      <PageHead
        title="Health education & public health response"
        sub="Community awareness, campaigns, outbreak surveillance and emergency response"
      >
        <Seg options={['Sessions', 'Campaigns', 'Surveillance']} value={tab} onChange={setTab} />
        <button className="btn btn-primary" onClick={() => setPlan(true)}>
          <Icon name="plus" size={15} /> Plan session
        </button>
      </PageHead>

      <div className="grid rsp-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        <StatCard label="Sessions this quarter" value={EDU_SESSIONS.length} icon="education" tone="accent"
          sub={<span className="dim">{planned.length} scheduled ahead</span>} />
        <StatCard label="Participants reached" value={FMT.int(reached)} icon="patients" tone="up"
          sub={<span className="dim">Across {completed.length} completed sessions</span>} />
        <StatCard label="Attendance vs target" value={FMT.rate(attendanceRate)} icon="activity"
          tone={attendanceRate >= 80 ? 'up' : 'warn'} sub={<span className="dim">Turnout against invitation</span>} />
        <StatCard label="Active alerts" value={SURVEILLANCE.filter((s) => s.week >= s.threshold).length}
          icon="alert" tone="down" sub={<span className="dim">Conditions above ward threshold</span>} />
      </div>

      {tab === 'Sessions' && (
        <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 340px', alignItems: 'start' }}>
          <Panel title="Awareness session register" sub="Planned and completed community sessions" bodyless>
            {EDU_SESSIONS.length === 0 ? <Empty icon="education">No sessions recorded</Empty> : (
              <div className="dt-wrap">
                <table className="dt">
                  <thead>
                    <tr>
                      <th style={{ paddingLeft: 16 }}>Session</th>
                      <th className="l">Village</th>
                      <th className="l">Audience</th>
                      <th>Date</th>
                      <th>Target</th>
                      <th>Attended</th>
                      <th>Turnout</th>
                      <th className="l">Facilitator</th>
                      <th className="l" style={{ paddingRight: 16 }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {EDU_SESSIONS.map((s) => {
                      const rate = s.attended ? (s.attended / s.target) * 100 : null;
                      return (
                        <tr key={s.id} onClick={() => toast({ title: s.topic, desc: `${s.village} · ${FMT.date(s.date)}` })}>
                          <td className="l" style={{ paddingLeft: 16 }}>
                            <div style={{ minWidth: 0 }}>
                              <div className="trunc" style={{ fontWeight: 500 }}>{s.topic}</div>
                              <div className="ds mono faint" style={{ fontSize: 11 }}>{s.id}</div>
                            </div>
                          </td>
                          <td className="l dim">{s.village}</td>
                          <td className="l dim">{s.audience}</td>
                          <td className="num faint">{FMT.dateShort(s.date)}</td>
                          <td className="num">{s.target}</td>
                          <td className="num">{s.attended ?? <span className="faint">—</span>}</td>
                          <td className={'num ' + (rate == null ? 'faint' : rate >= 80 ? 'up' : 'warnc')}>
                            {rate == null ? '—' : FMT.rate(rate)}
                          </td>
                          <td className="l dim">{s.by}</td>
                          <td className="l" style={{ paddingRight: 16 }}><StatusBadge status={s.status} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Standard topic set" sub="National health education curriculum" bodyless>
            <div style={{ padding: '6px 0' }}>
              {TOPICS.map((t) => (
                <div key={t.t} className="row" style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-soft)' }}>
                  <span className="stat-ic" style={{ background: 'var(--accent-soft)', color: 'var(--accent-2)' }}>
                    <Icon name={t.i} size={14} />
                  </span>
                  <span style={{ fontSize: 12.5 }}>{t.t}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}

      {tab === 'Campaigns' && (
        <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start' }}>
          <Panel title="Government health campaigns" sub="Clinic participation and progress">
            {CAMPAIGNS.map((c) => (
              <div key={c.name} style={{ padding: '12px 0', borderBottom: '1px solid var(--border-soft)' }}>
                <div className="row" style={{ marginBottom: 8 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 500 }} className="trunc">{c.name}</div>
                    <div className="faint" style={{ fontSize: 11.5 }}>{c.window}</div>
                  </div>
                  <span className="spacer" />
                  <StatusBadge status={c.status} />
                </div>
                <GaugeRow label={`${FMT.int(c.done)} of ${FMT.int(c.target)}`} value={c.done} max={c.target}
                  tone={c.progress >= 90 ? 'up' : c.progress >= 50 ? 'warn' : 'flat'}
                  display={FMT.rate(c.progress)} />
              </div>
            ))}
          </Panel>

          <div className="grid" style={{ gap: 14 }}>
            <Panel title="Emergency & disaster readiness" sub="Standing clinic responsibilities">
              {[
                { t: 'Disaster response', d: 'Cyclone shelter health post, first aid, safe water tablets', ok: true },
                { t: 'Epidemic management', d: 'Case detection, line listing, sample referral', ok: true },
                { t: 'Dengue response', d: 'Fever screening, larval source reduction, awareness', ok: true },
                { t: 'Measles outbreak', d: 'Case-based surveillance and catch-up vaccination', ok: true },
                { t: 'Public health surveillance', d: 'Weekly reporting to the Upazila surveillance officer', ok: true },
              ].map((r) => (
                <div key={r.t} className="row" style={{ padding: '9px 0', borderBottom: '1px solid var(--border-soft)', alignItems: 'flex-start' }}>
                  <Icon name="check" size={15} className="up" style={{ marginTop: 2, flex: 'none' }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{r.t}</div>
                    <div className="faint" style={{ fontSize: 11.5 }}>{r.d}</div>
                  </div>
                </div>
              ))}
            </Panel>

            <NoteStrip tone="info" icon="info">
              Community clinics act as the frontline node in every national health campaign — from Vitamin A Plus
              rounds to outbreak response — because they are the only permanent government facility at ward level.
            </NoteStrip>
          </div>
        </div>
      )}

      {tab === 'Surveillance' && (
        <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start' }}>
          <Panel title="Weekly disease surveillance" sub="Cases detected at the clinic this epidemiological week" bodyless>
            <div className="dt-wrap">
              <table className="dt">
                <thead>
                  <tr>
                    <th style={{ paddingLeft: 16 }}>Condition</th>
                    <th>This week</th>
                    <th>Last week</th>
                    <th>Change</th>
                    <th>Alert threshold</th>
                    <th className="l" style={{ paddingRight: 16 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {SURVEILLANCE.map((s) => {
                    const breach = s.week >= s.threshold;
                    const delta = s.week - s.prevWeek;
                    return (
                      <tr key={s.disease}>
                        <td className="l" style={{ paddingLeft: 16, fontWeight: 500 }}>{s.disease}</td>
                        <td className={'num ' + (breach ? 'down' : '')} style={{ fontWeight: 600 }}>{s.week}</td>
                        <td className="num faint">{s.prevWeek}</td>
                        <td className={'num ' + (delta > 0 ? 'down' : delta < 0 ? 'up' : 'faint')}>
                          {delta === 0 ? '—' : FMT.sign(delta, 0)}
                        </td>
                        <td className="num faint">{s.threshold}</td>
                        <td className="l" style={{ paddingRight: 16 }}>
                          <span className={'badge ' + (breach ? 'red' : 'green')}>
                            <i className="badge-dot" />{breach ? 'Above threshold' : 'Below threshold'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>

          <div className="grid" style={{ gap: 14 }}>
            <Panel title="Outbreak response checklist" sub="Triggered when a threshold is crossed">
              {[
                'Line-list every suspected case with address and onset date',
                'Notify the Upazila Health Complex surveillance focal point within 24 hours',
                'Collect and refer samples as instructed by the Upazila',
                'Run source-reduction and awareness activity in the affected village',
                'Report daily until the outbreak is declared over',
              ].map((t, i) => (
                <div key={t} className="row" style={{ padding: '8px 0', borderBottom: '1px solid var(--border-soft)', alignItems: 'flex-start' }}>
                  <span className="step-num" style={{ width: 22, height: 22, fontSize: 11 }}>{i + 1}</span>
                  <span className="dim" style={{ fontSize: 12.5 }}>{t}</span>
                </div>
              ))}
            </Panel>
            <NoteStrip tone="risk" icon="alert">
              Dengue is above the ward alert threshold. Start the checklist today and record the notification
              reference in the clinic register.
            </NoteStrip>
          </div>
        </div>
      )}

      {plan && (
        <Modal
          title="Plan an awareness session"
          icon="education" iconTone="info"
          onClose={() => setPlan(false)}
          foot={
            <>
              <button className="btn btn-ghost btn-block" onClick={() => setPlan(false)}>Cancel</button>
              <button className="btn btn-primary btn-block"
                onClick={() => { setPlan(false); toast({ title: 'Session scheduled', desc: `${form.topic} · ${form.village}` }); }}>
                <Icon name="check" size={15} /> Schedule
              </button>
            </>
          }
        >
          <Field label="Topic" req>
            <SelectInput value={form.topic} onChange={(v) => setForm((s) => ({ ...s, topic: v }))}
              options={TOPICS.map((t) => t.t)} />
          </Field>
          <Field label="Village" req>
            <SelectInput value={form.village} onChange={(v) => setForm((s) => ({ ...s, village: v }))}
              options={CLINIC.catchmentVillages} />
          </Field>
          <Field label="Target audience">
            <PillRow multi value={form.audience} onChange={(v) => setForm((s) => ({ ...s, audience: v }))}
              options={['Households', 'Mothers', 'Adolescent girls', 'Adults 35+', 'Community leaders']} />
          </Field>
          <Field label="Expected participants">
            <TextInput value={form.target} onChange={(v) => setForm((s) => ({ ...s, target: v }))} numeric />
          </Field>
        </Modal>
      )}
    </div>
  );
}
