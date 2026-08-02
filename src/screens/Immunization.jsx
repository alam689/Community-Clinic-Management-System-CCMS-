import React, { useState } from 'react';
import FMT from '../data/fmt.js';
import {
  ANTIGENS, EPI_REGISTER, EPI_SESSIONS, VACCINE_STOCK, COLD_CHAIN, EPI_COVERAGE,
  TODAY, dueImmunization,
} from '../data/mock.js';
import {
  AreaChart, Drawer, GaugeRow, Icon, KV, NoteStrip, PageHead, Panel, Seg,
  StatCard, SymTag,
} from '../components/ui.jsx';

const CELL_LABEL = { done: '✓', due: '!', late: '×', na: '·' };

export default function Immunization({ nav, toast }) {
  const [tab, setTab] = useState('Register');
  const [open, setOpen] = useState(null);

  const coldSeries = COLD_CHAIN.map((c) => ({ date: c.date, value: c.pm }));
  const outOfRange = COLD_CHAIN.filter((c) => c.am < 2 || c.am > 8 || c.pm < 2 || c.pm > 8).length;
  const totalDoses = VACCINE_STOCK.reduce((s, v) => s + v.doses, 0);

  return (
    <div className="page">
      <PageHead
        title="Expanded Programme on Immunization"
        sub="Every community clinic operates as an EPI vaccination centre"
      >
        <Seg options={['Register', 'Sessions', 'Cold chain', 'Coverage']} value={tab} onChange={setTab} />
        <button className="btn btn-primary"
          onClick={() => toast({ title: 'Session opened', desc: `${EPI_SESSIONS[0].site} · ${FMT.date(EPI_SESSIONS[0].date)}` })}>
          <Icon name="plus" size={15} /> Open session
        </button>
      </PageHead>

      <div className="grid rsp-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        <StatCard label="Children in EPI register" value={EPI_REGISTER.length} icon="vaccine" tone="accent"
          sub={<span className="dim">Aged 0–23 months</span>} />
        <StatCard label="Doses due or overdue" value={dueImmunization.length} icon="alert" tone="warn"
          sub={<span className="dim">Defaulter tracing needed</span>} />
        <StatCard label="Doses in cold store" value={FMT.int(totalDoses)} icon="store" tone="up"
          sub={<span className="dim">Across {VACCINE_STOCK.length} antigens</span>} />
        <StatCard label="Cold chain excursions" value={outOfRange} icon="thermo" tone={outOfRange ? 'down' : 'up'}
          sub={<span className="dim">Last 14 days · target 2–8 °C</span>} />
      </div>

      {tab === 'Register' && (
        <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 320px', alignItems: 'start' }}>
          <Panel title="Immunization card matrix" sub="Dose status per child against the national schedule" bodyless>
            <div className="dt-wrap">
              <table className="vx-grid">
                <thead>
                  <tr>
                    <th style={{ paddingLeft: 16, minWidth: 190 }}>Child</th>
                    <th>Age</th>
                    {ANTIGENS.map((a) => <th key={a.code}>{a.label}</th>)}
                    <th style={{ paddingRight: 16 }}>Next due</th>
                  </tr>
                </thead>
                <tbody>
                  {EPI_REGISTER.map((c) => (
                    <tr key={c.reg} onClick={() => setOpen(c)} style={{ cursor: 'pointer' }}>
                      <td style={{ paddingLeft: 16 }}>
                        <div className="sym-cell">
                          <SymTag text={c.name} size={26} />
                          <div style={{ minWidth: 0 }}>
                            <div className="tk trunc" style={{ fontSize: 12.5 }}>{c.name}</div>
                            <div className="ds mono">{c.card}</div>
                          </div>
                        </div>
                      </td>
                      <td className="num faint">{FMT.age(c.ageMonths)}</td>
                      {ANTIGENS.map((a) => (
                        <td key={a.code}>
                          <span className={'vx-cell ' + c.doses[a.code]} title={`${a.label} — ${c.doses[a.code]}`}>
                            {CELL_LABEL[c.doses[a.code]]}
                          </span>
                        </td>
                      ))}
                      <td className="num faint" style={{ paddingRight: 16 }}>{FMT.dateShort(c.nextDue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="panel-body" style={{ borderTop: '1px solid var(--border-soft)' }}>
              <div className="legend">
                <span><span className="vx-cell done" style={{ width: 18, height: 18, fontSize: 9 }}>✓</span> Given</span>
                <span><span className="vx-cell due" style={{ width: 18, height: 18, fontSize: 9 }}>!</span> Due now</span>
                <span><span className="vx-cell late" style={{ width: 18, height: 18, fontSize: 9 }}>×</span> Overdue</span>
                <span><span className="vx-cell na" style={{ width: 18, height: 18, fontSize: 9 }}>·</span> Not yet eligible</span>
              </div>
            </div>
          </Panel>

          <div className="grid" style={{ gap: 14 }}>
            <Panel title="National EPI schedule" bodyless>
              <div className="kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                {ANTIGENS.map((a) => <KV key={a.code} k={a.label} v={a.due} />)}
                <KV k="Td (pregnant women)" v="5-dose lifetime course" />
              </div>
            </Panel>
            <NoteStrip tone="warn" icon="alert">
              {dueImmunization.length} children have a due or overdue dose. Share the defaulter list with the
              Health Assistant before the next outreach session.
            </NoteStrip>
          </div>
        </div>
      )}

      {tab === 'Sessions' && (
        <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 340px', alignItems: 'start' }}>
          <Panel title="Upcoming EPI sessions" sub="Fixed clinic days and outreach sites" bodyless>
            {EPI_SESSIONS.map((s) => {
              const d = new Date(s.date + 'T00:00:00');
              return (
                <div className="sess-row" key={s.date + s.site}>
                  <div className="sess-date">
                    <div className="m">{d.toLocaleDateString('en-GB', { month: 'short' })}</div>
                    <div className="d">{d.getDate()}</div>
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }} className="trunc">{s.site}</div>
                    <div className="faint" style={{ fontSize: 11.5 }}>{s.type} · {s.staff}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="num" style={{ fontSize: 14, fontWeight: 600 }}>{s.target}</div>
                    <div className="faint" style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 0.6 }}>target</div>
                  </div>
                  <span className="badge blue" style={{ marginLeft: 8 }}>
                    <i className="badge-dot" />{FMT.relDays(FMT.daysFrom(s.date, TODAY))}
                  </span>
                </div>
              );
            })}
          </Panel>

          <Panel title="Vaccine stock" sub="Vials held in the clinic ILR" bodyless>
            <div className="dt-wrap">
              <table className="dt dense">
                <thead>
                  <tr>
                    <th style={{ paddingLeft: 16 }}>Antigen</th>
                    <th>Vials</th>
                    <th>Doses</th>
                    <th className="l">VVM</th>
                    <th style={{ paddingRight: 16 }}>Expiry</th>
                  </tr>
                </thead>
                <tbody>
                  {VACCINE_STOCK.map((v) => (
                    <tr key={v.name}>
                      <td className="l" style={{ paddingLeft: 16 }}>{v.name}</td>
                      <td className="num">{v.vials}</td>
                      <td className="num">{v.doses}</td>
                      <td className="l">
                        <span className={'badge ' + (v.vvm === 'Stage 1' ? 'green' : 'amber')}>
                          <i className="badge-dot" />{v.vvm}
                        </span>
                      </td>
                      <td className="num faint" style={{ paddingRight: 16 }}>{FMT.dateShort(v.expiry)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}

      {tab === 'Cold chain' && (
        <div className="grid rsp-2" style={{ gridTemplateColumns: '1.5fr 1fr', alignItems: 'start' }}>
          <Panel title="Refrigerator temperature log" sub="Afternoon reading, last 14 days · safe range 2–8 °C">
            <AreaChart data={coldSeries} height={230} tone={outOfRange ? 'down' : 'up'} refValue={8} valueLabel=" °C" />
            <div className="divider" />
            <NoteStrip tone={outOfRange ? 'risk' : 'info'} icon={outOfRange ? 'alert' : 'check'}>
              {outOfRange
                ? `${outOfRange} reading(s) fell outside 2–8 °C. Check the ILR, quarantine affected vials and report to the Upazila EPI supervisor.`
                : 'All readings within the safe 2–8 °C range. Continue twice-daily recording, morning and afternoon.'}
            </NoteStrip>
          </Panel>

          <Panel title="Temperature register" sub="Twice-daily readings" bodyless>
            <div className="dt-wrap panel-scroll">
              <table className="dt dense">
                <thead>
                  <tr>
                    <th style={{ paddingLeft: 16 }}>Date</th>
                    <th>Morning</th>
                    <th>Afternoon</th>
                    <th style={{ paddingRight: 16 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...COLD_CHAIN].reverse().map((c) => {
                    const bad = c.am < 2 || c.am > 8 || c.pm < 2 || c.pm > 8;
                    return (
                      <tr key={c.date}>
                        <td className="l" style={{ paddingLeft: 16 }}>{FMT.dateShort(c.date)}</td>
                        <td className={'num ' + (c.am < 2 || c.am > 8 ? 'down' : '')}>{FMT.n(c.am, 1)}</td>
                        <td className={'num ' + (c.pm < 2 || c.pm > 8 ? 'down' : '')}>{FMT.n(c.pm, 1)}</td>
                        <td style={{ paddingRight: 16 }}>
                          <span className={'badge ' + (bad ? 'red' : 'green')}>
                            <i className="badge-dot" />{bad ? 'Excursion' : 'In range'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}

      {tab === 'Coverage' && (
        <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start' }}>
          <Panel title="Antigen coverage" sub="Cumulative, current financial year">
            {EPI_COVERAGE.map((c) => {
              const pct = (c.given / c.target) * 100;
              return (
                <GaugeRow key={c.antigen} label={c.antigen} value={c.given} max={c.target}
                  tone={pct >= 95 ? 'up' : pct >= 85 ? 'warn' : 'down'}
                  display={`${FMT.rate(pct)}`} />
              );
            })}
            <div className="divider" />
            <div className="legend">
              <span><i style={{ background: 'var(--up)' }} /> ≥ 95% target met</span>
              <span><i style={{ background: 'var(--warn)' }} /> 85–95%</span>
              <span><i style={{ background: 'var(--down)' }} /> below 85%</span>
            </div>
          </Panel>

          <Panel title="Coverage detail" bodyless>
            <div className="dt-wrap">
              <table className="dt">
                <thead>
                  <tr>
                    <th style={{ paddingLeft: 16 }}>Antigen</th>
                    <th>Target</th>
                    <th>Given</th>
                    <th>Gap</th>
                    <th style={{ paddingRight: 16 }}>Coverage</th>
                  </tr>
                </thead>
                <tbody>
                  {EPI_COVERAGE.map((c) => {
                    const pct = (c.given / c.target) * 100;
                    return (
                      <tr key={c.antigen}>
                        <td className="l" style={{ paddingLeft: 16, fontWeight: 500 }}>{c.antigen}</td>
                        <td className="num faint">{c.target}</td>
                        <td className="num">{c.given}</td>
                        <td className="num down">{c.target - c.given}</td>
                        <td className={'num ' + (pct >= 95 ? 'up' : pct >= 85 ? 'warnc' : 'down')}
                          style={{ paddingRight: 16, fontWeight: 600 }}>
                          {FMT.rate(pct)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}

      {open && (
        <Drawer
          title={open.name}
          sub={`${open.card} · ${FMT.ageLong(open.ageMonths)} · ${open.village}`}
          onClose={() => setOpen(null)}
          foot={
            <button className="btn btn-primary btn-block"
              onClick={() => { setOpen(null); toast({ title: 'Dose recorded', desc: `${open.name} · immunization card updated` }); }}>
              <Icon name="check" size={15} /> Record dose given
            </button>
          }
        >
          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="kv-grid">
              <KV k="EPI card no" v={open.card} />
              <KV k="Registration" v={open.reg} />
              <KV k="Guardian" v={open.guardian || '—'} />
              <KV k="Village" v={open.village} />
              <KV k="Age" v={FMT.ageLong(open.ageMonths)} />
              <KV k="Next due" v={FMT.date(open.nextDue)} />
            </div>
          </div>

          <div className="faint" style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10 }}>
            Dose history
          </div>
          {ANTIGENS.map((a) => {
            const s = open.doses[a.code];
            const tone = s === 'done' ? 'green' : s === 'due' ? 'amber' : s === 'late' ? 'red' : 'grey';
            const label = s === 'done' ? 'Given' : s === 'due' ? 'Due now' : s === 'late' ? 'Overdue' : 'Not yet eligible';
            return (
              <div key={a.code} className="row" style={{ padding: '8px 0', borderBottom: '1px solid var(--border-soft)' }}>
                <span className={'vx-cell ' + s}>{CELL_LABEL[s]}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{a.label}</div>
                  <div className="faint" style={{ fontSize: 11.5 }}>Scheduled at {a.due}</div>
                </div>
                <span className="spacer" />
                <span className={'badge ' + tone}><i className="badge-dot" />{label}</span>
              </div>
            );
          })}
        </Drawer>
      )}
    </div>
  );
}
