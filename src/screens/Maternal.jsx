import React, { useMemo, useState } from 'react';
import FMT from '../data/fmt.js';
import {
  ANC_REGISTER, PNC_REGISTER, DELIVERIES, CLINIC, TODAY, overdueANC, highRiskANC,
} from '../data/mock.js';
import {
  Drawer, Empty, GaugeRow, Icon, KV, NoteStrip, PageHead, Panel, Seg, StatCard,
  StatusBadge, SymTag, Th, Timeline, useSort,
} from '../components/ui.jsx';

export default function Maternal({ nav, toast }) {
  const [tab, setTab] = useState('ANC');
  const [risk, setRisk] = useState('All');
  const [open, setOpen] = useState(null);

  const ancRows = useMemo(
    () => (risk === 'All' ? ANC_REGISTER : ANC_REGISTER.filter((a) => a.risk === risk)),
    [risk]
  );
  const { sorted, sort, toggle } = useSort(ancRows, 'ga', 'desc');

  const anc4 = ANC_REGISTER.filter((a) => a.visitsDone >= 4).length;
  const facilityPlan = ANC_REGISTER.filter((a) => a.plan !== 'CC (NVD)').length;

  return (
    <div className="page">
      <PageHead
        title="Maternal healthcare"
        sub={`Pregnancy registration, ANC, PNC and normal delivery · ${CLINIC.name}`}
      >
        <Seg options={['ANC', 'PNC', 'Deliveries']} value={tab} onChange={setTab} />
        <button className="btn btn-primary" onClick={() => nav('register')}>
          <Icon name="plus" size={15} /> Register pregnancy
        </button>
      </PageHead>

      <div className="grid rsp-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        <StatCard label="Pregnancies tracked" value={ANC_REGISTER.length} icon="maternal" tone="accent"
          sub={<span className="dim">{FMT.int(ANC_REGISTER.filter((a) => a.ga >= 28).length)} in third trimester</span>} />
        <StatCard label="High-risk pregnancies" value={highRiskANC.length} icon="alert" tone="down"
          sub={<span className="dim">Flagged for facility delivery</span>} />
        <StatCard label="Overdue ANC visits" value={overdueANC.length} icon="clock" tone="warn"
          sub={<span className="dim">Household follow-up needed</span>} />
        <StatCard label="Deliveries at clinic" value={DELIVERIES.length} icon="delivery" tone="up"
          sub={<span className="dim">Normal vaginal deliveries, last 30 days</span>} />
      </div>

      {tab === 'ANC' && (
        <>
          <div className="row" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
            <Seg options={['All', 'High', 'Normal']} value={risk} onChange={setRisk} />
            <span className="spacer" />
            <span className="faint" style={{ fontSize: 12 }}>{sorted.length} women in the register</span>
          </div>

          <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 320px', alignItems: 'start' }}>
            <Panel bodyless>
              {sorted.length === 0 ? <Empty icon="maternal">No pregnancies match this filter</Empty> : (
                <div className="dt-wrap">
                  <table className="dt">
                    <thead>
                      <tr>
                        <Th label="Mother" sortKey="name" sort={sort} toggle={toggle} align="l" />
                        <Th label="Village" sortKey="village" sort={sort} toggle={toggle} align="l" />
                        <Th label="GA" sortKey="ga" sort={sort} toggle={toggle} />
                        <Th label="EDD" sortKey="edd" sort={sort} toggle={toggle} />
                        <Th label="ANC" sortKey="visitsDone" sort={sort} toggle={toggle} />
                        <Th label="Hb" sortKey="hb" sort={sort} toggle={toggle} />
                        <Th label="BP" />
                        <Th label="Td" sortKey="tt" sort={sort} toggle={toggle} />
                        <Th label="Next visit" sortKey="nextVisit" sort={sort} toggle={toggle} />
                        <Th label="Risk" align="l" />
                      </tr>
                    </thead>
                    <tbody>
                      {sorted.map((a) => {
                        const overdue = a.nextVisit < TODAY;
                        const anaemic = a.hb < 11;
                        const highBp = a.bpSys >= 140 || a.bpDia >= 90;
                        return (
                          <tr key={a.id} onClick={() => setOpen(a)}>
                            <td className="l">
                              <div className="sym-cell">
                                <SymTag text={a.name} />
                                <div style={{ minWidth: 0 }}>
                                  <div className="tk trunc">{a.name}</div>
                                  <div className="ds mono">{a.id} · G{a.gravida}</div>
                                </div>
                              </div>
                            </td>
                            <td className="l dim">{a.village}</td>
                            <td className="num">{a.ga}w</td>
                            <td className="num faint">{FMT.dateShort(a.edd)}</td>
                            <td className="num">
                              <span style={{ color: a.visitsDone >= 4 ? 'var(--up)' : a.visitsDone <= 1 ? 'var(--down)' : 'inherit' }}>
                                {a.visitsDone}/4
                              </span>
                            </td>
                            <td className={'num ' + (anaemic ? 'down' : 'up')}>{FMT.n(a.hb, 1)}</td>
                            <td className={'num ' + (highBp ? 'down' : '')}>{FMT.bp(a.bpSys, a.bpDia)}</td>
                            <td className="num">{a.tt}</td>
                            <td className={'num ' + (overdue ? 'down' : 'faint')}>
                              {FMT.relDays(FMT.daysFrom(a.nextVisit, TODAY))}
                            </td>
                            <td className="l"><StatusBadge status={a.risk} /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <div className="grid" style={{ gap: 14 }}>
              <Panel title="ANC coverage" sub="Against this month's target">
                <GaugeRow label="1st visit (before 16w)" value={ANC_REGISTER.length} max={ANC_REGISTER.length + 4}
                  tone="up" display={`${ANC_REGISTER.length}`} />
                <GaugeRow label="4+ visits completed" value={anc4} max={ANC_REGISTER.length}
                  tone={anc4 / ANC_REGISTER.length > 0.5 ? 'up' : 'warn'} display={`${anc4}`} />
                <GaugeRow label="Td 2+ doses" value={ANC_REGISTER.filter((a) => a.tt >= 2).length}
                  max={ANC_REGISTER.length} tone="up" display={`${ANC_REGISTER.filter((a) => a.tt >= 2).length}`} />
                <GaugeRow label="IFA supplied" value={ANC_REGISTER.filter((a) => a.ifaGiven).length}
                  max={ANC_REGISTER.length} tone="up" display={`${ANC_REGISTER.filter((a) => a.ifaGiven).length}`} />
                <GaugeRow label="Facility delivery planned" value={facilityPlan} max={ANC_REGISTER.length}
                  tone="accent" display={`${facilityPlan}`} />
              </Panel>

              <Panel title="High-risk register" sub="Refer for facility delivery" bodyless>
                {highRiskANC.length === 0 ? <Empty icon="check">No high-risk pregnancies</Empty> : (
                  <div style={{ padding: '4px 0' }}>
                    {highRiskANC.slice(0, 6).map((a) => (
                      <button key={a.id} onClick={() => setOpen(a)} className="sess-row" style={{ width: '100%', textAlign: 'left' }}>
                        <SymTag text={a.name} />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div className="trunc" style={{ fontSize: 13, fontWeight: 500 }}>{a.name}</div>
                          <div className="faint" style={{ fontSize: 11.5 }}>{a.risks.join(' · ') || 'Risk flagged'}</div>
                        </div>
                        <span className="num faint" style={{ fontSize: 12 }}>{a.ga}w</span>
                      </button>
                    ))}
                  </div>
                )}
              </Panel>

              <NoteStrip tone="risk" icon="alert">
                Any pregnancy with severe anaemia (Hb &lt; 9), BP ≥ 140/90, or a previous caesarean must be
                referred to the Upazila Health Complex for delivery planning.
              </NoteStrip>
            </div>
          </div>
        </>
      )}

      {tab === 'PNC' && (
        <Panel title="Postnatal care register" sub="Mothers within 42 days of delivery" bodyless>
          <div className="dt-wrap">
            <table className="dt">
              <thead>
                <tr>
                  <th style={{ paddingLeft: 16 }}>Mother</th>
                  <th className="l">Village</th>
                  <th>Delivery</th>
                  <th>Day</th>
                  <th className="l">Place</th>
                  <th className="l">Mode</th>
                  <th>Baby</th>
                  <th>Birth wt</th>
                  <th>PNC visits</th>
                  <th className="l">Feeding</th>
                  <th className="l" style={{ paddingRight: 16 }}>Complication</th>
                </tr>
              </thead>
              <tbody>
                {PNC_REGISTER.map((p) => (
                  <tr key={p.id} onClick={() => toast({ title: 'PNC record', desc: `${p.name} · day ${p.daysPost}` })}>
                    <td className="l" style={{ paddingLeft: 16 }}>
                      <div className="sym-cell">
                        <SymTag text={p.name} />
                        <div style={{ minWidth: 0 }}>
                          <div className="tk trunc">{p.name}</div>
                          <div className="ds mono">{p.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="l dim">{p.village}</td>
                    <td className="num faint">{FMT.dateShort(p.deliveryDate)}</td>
                    <td className="num">{p.daysPost}</td>
                    <td className="l">{p.place}</td>
                    <td className="l dim">{p.mode}</td>
                    <td className="num">{p.babySex}</td>
                    <td className={'num ' + (p.babyWeight < 2.5 ? 'down' : 'up')}>{FMT.n(p.babyWeight, 2)}</td>
                    <td className="num">{p.visitsDone}/4</td>
                    <td className="l"><StatusBadge status={p.breastfeeding} dot={false} /></td>
                    <td className="l" style={{ paddingRight: 16 }}>
                      {p.complication
                        ? <span className="badge red"><i className="badge-dot" />{p.complication}</span>
                        : <span className="faint">None</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === 'Deliveries' && (
        <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 340px', alignItems: 'start' }}>
          <Panel title="Normal delivery register" sub="Conducted at the community clinic" bodyless>
            <div className="dt-wrap">
              <table className="dt">
                <thead>
                  <tr>
                    <th style={{ paddingLeft: 16 }}>Case</th>
                    <th className="l">Mother</th>
                    <th>Date</th>
                    <th className="l">Outcome</th>
                    <th>Sex</th>
                    <th>Birth weight</th>
                    <th className="l">Attendant</th>
                    <th className="l" style={{ paddingRight: 16 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERIES.map((d) => (
                    <tr key={d.id}>
                      <td className="l mono" style={{ paddingLeft: 16, fontSize: 12 }}>{d.id}</td>
                      <td className="l">{d.mother}</td>
                      <td className="num faint">{FMT.dateShort(d.date)}</td>
                      <td className="l up">{d.outcome}</td>
                      <td className="num">{d.sex}</td>
                      <td className={'num ' + (d.weight < 2.5 ? 'down' : 'up')}>{FMT.n(d.weight, 2)} kg</td>
                      <td className="l dim">{d.attendant}</td>
                      <td className="l" style={{ paddingRight: 16 }}>
                        <span className={'badge ' + (d.status.startsWith('Referred') ? 'amber' : 'green')}>
                          <i className="badge-dot" />{d.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <div className="grid" style={{ gap: 14 }}>
            <Panel title="Delivery readiness" bodyless>
              <div className="kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                <KV k="Trained attendant on site" v={<span className="up">Yes</span>} />
                <KV k="Delivery kit" v={<span className="up">Sterile · 4 sets</span>} />
                <KV k="Chlorhexidine (cord care)" v="88 tubes" />
                <KV k="Newborn resuscitation bag" v={<span className="up">Available</span>} />
                <KV k="Emergency transport" v="On call · 18 min" />
                <KV k="Referral facility" v={CLINIC.referralChain[1].name.split(' ').slice(0, 3).join(' ')} />
              </div>
            </Panel>
            <NoteStrip tone="info" icon="info">
              Normal vaginal delivery is offered only where a trained provider and the required supplies are
              present. Any complication triggers immediate referral with an accompanying escort.
            </NoteStrip>
          </div>
        </div>
      )}

      {open && (
        <Drawer
          title={open.name}
          sub={`${open.id} · ${open.village} · G${open.gravida}`}
          onClose={() => setOpen(null)}
          foot={
            <>
              <button className="btn btn-primary btn-block"
                onClick={() => { setOpen(null); toast({ title: 'ANC visit recorded', desc: `${open.name} · visit ${open.visitsDone + 1}` }); }}>
                <Icon name="check" size={15} /> Record ANC visit
              </button>
              <button className="btn" onClick={() => { setOpen(null); nav('referrals'); }}>
                <Icon name="referral" size={15} />
              </button>
            </>
          }
        >
          {open.risk === 'High' && (
            <div style={{ marginBottom: 14 }}>
              <NoteStrip tone="risk" icon="alert">
                High-risk pregnancy: {open.risks.join(', ')}. Plan a facility delivery and counsel the family on
                danger signs.
              </NoteStrip>
            </div>
          )}

          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="kv-grid">
              <KV k="Gestational age" v={`${open.ga} weeks`} />
              <KV k="Expected delivery" v={FMT.date(open.edd)} />
              <KV k="LMP" v={FMT.date(open.lmp)} />
              <KV k="Gravida" v={open.gravida} />
              <KV k="Haemoglobin" v={<span className={open.hb < 11 ? 'down' : 'up'}>{FMT.n(open.hb, 1)} g/dL</span>} />
              <KV k="Blood pressure" v={<span className={open.bpSys >= 140 ? 'down' : ''}>{FMT.bp(open.bpSys, open.bpDia)}</span>} />
              <KV k="Weight" v={FMT.weight(open.weight)} />
              <KV k="Td doses" v={`${open.tt} of 5`} />
              <KV k="IFA supplied" v={open.ifaGiven ? <span className="up">Yes</span> : <span className="down">No</span>} />
              <KV k="Delivery plan" v={open.plan} />
              <KV k="Phone" v={open.phone} />
              <KV k="Next visit" v={FMT.date(open.nextVisit)} />
            </div>
          </div>

          <div className="faint" style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase' }}>
            ANC schedule
          </div>
          <Timeline rows={[
            { title: 'Visit 1 — registration & booking', sub: 'Before 16 weeks · Hb, BP, weight, Td-1', state: open.visitsDone >= 1 ? 'done' : '' },
            { title: 'Visit 2 — 24–28 weeks', sub: 'BP, weight, IFA, danger-sign counselling', state: open.visitsDone >= 2 ? 'done' : open.visitsDone === 1 ? 'active' : '' },
            { title: 'Visit 3 — 32 weeks', sub: 'Foetal growth, birth plan, Td-2', state: open.visitsDone >= 3 ? 'done' : open.visitsDone === 2 ? 'active' : '' },
            { title: 'Visit 4 — 36 weeks', sub: 'Delivery preparedness, transport plan', state: open.visitsDone >= 4 ? 'done' : open.visitsDone === 3 ? 'active' : '' },
            { title: 'Delivery & PNC', sub: `Planned at ${open.plan}` },
          ]} />
        </Drawer>
      )}
    </div>
  );
}
