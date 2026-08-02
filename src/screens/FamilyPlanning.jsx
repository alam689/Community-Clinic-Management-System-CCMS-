import React, { useState } from 'react';
import FMT from '../data/fmt.js';
import { FP_METHODS, FP_CLIENTS, FP_TREND, TODAY, STAFF } from '../data/mock.js';
import {
  AreaChart, Empty, GaugeRow, Icon, Modal, NoteStrip, PageHead, Panel, PillRow,
  Select, StatCard, StatusBadge, SymTag, Th, useSort,
} from '../components/ui.jsx';

export default function FamilyPlanning({ nav, toast }) {
  const [method, setMethod] = useState('All methods');
  const [counsel, setCounsel] = useState(false);
  const [chosen, setChosen] = useState('OP');
  const [topics, setTopics] = useState(['Birth spacing']);

  const rows = method === 'All methods' ? FP_CLIENTS : FP_CLIENTS.filter((c) => c.method === method);
  const { sorted, sort, toggle } = useSort(rows, 'nextSupply', 'asc');

  const totalUsers = FP_METHODS.reduce((s, m) => s + m.users, 0);
  const eligibleCouples = 782;
  const cpr = (totalUsers / eligibleCouples) * 100;
  const acceptorSeries = FP_TREND.map((t) => ({ date: t.month + '-01', value: t.newAcceptors }));
  const dueSupply = FP_CLIENTS.filter((c) => c.nextSupply <= TODAY).length;
  const lowCommodity = FP_METHODS.filter((m) => m.stock != null && m.stock < m.reorder);

  return (
    <div className="page">
      <PageHead
        title="Family planning"
        sub={`Counselling, contraceptive supply and birth spacing · ${STAFF[2].name} (${STAFF[2].role})`}
      >
        <Select value={method} onChange={setMethod}
          options={['All methods', ...FP_METHODS.slice(0, 4).map((m) => m.name)]} />
        <button className="btn btn-primary" onClick={() => setCounsel(true)}>
          <Icon name="plus" size={15} /> New counselling
        </button>
      </PageHead>

      <div className="grid rsp-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        <StatCard label="Current users" value={FMT.int(totalUsers)} icon="family" tone="accent"
          sub={<span className="dim">of {FMT.int(eligibleCouples)} eligible couples</span>} />
        <StatCard label="Contraceptive prevalence" value={FMT.rate(cpr)} icon="activity" tone="up"
          sub={<span className="dim">Target 65% · national indicator FP-02</span>} />
        <StatCard label="Supply due" value={dueSupply} icon="clock" tone="warn"
          sub={<span className="dim">Clients needing resupply this week</span>} />
        <StatCard label="Commodities below reorder" value={lowCommodity.length} icon="store"
          tone={lowCommodity.length ? 'down' : 'up'}
          sub={<span className="dim">Raise a requisition to the Upazila store</span>} />
      </div>

      <div className="grid rsp-2" style={{ gridTemplateColumns: '1.4fr 1fr', marginBottom: 14, alignItems: 'start' }}>
        <Panel title="New acceptors" sub="Monthly, last 12 months">
          <AreaChart data={acceptorSeries} height={200} tone="up"
            refValue={acceptorSeries.reduce((s, d) => s + d.value, 0) / acceptorSeries.length} />
          <div className="divider" />
          <div className="row" style={{ gap: 20, flexWrap: 'wrap' }}>
            <Fact k="Acceptors, 12 mo" v={FMT.int(FP_TREND.reduce((s, t) => s + t.newAcceptors, 0))} />
            <Fact k="Dropouts, 12 mo" v={FMT.int(FP_TREND.reduce((s, t) => s + t.dropouts, 0))} tone="down" />
            <Fact k="Net growth" v={FMT.int(FP_TREND.reduce((s, t) => s + t.newAcceptors - t.dropouts, 0))} tone="up" />
            <Fact k="Counselled this month" v={FMT.int(38)} />
          </div>
        </Panel>

        <Panel title="Method mix" sub="Share of current users" bodyless>
          <div className="panel-body">
            {FP_METHODS.map((m) => (
              <GaugeRow key={m.code} label={m.name} value={m.users} max={totalUsers}
                tone={m.color === 'info' ? 'accent' : m.color} display={FMT.int(m.users)} />
            ))}
          </div>
          <div className="dt-wrap" style={{ borderTop: '1px solid var(--border-soft)' }}>
            <table className="dt dense">
              <thead>
                <tr>
                  <th style={{ paddingLeft: 16 }}>Commodity</th>
                  <th>On hand</th>
                  <th>Reorder</th>
                  <th style={{ paddingRight: 16 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {FP_METHODS.filter((m) => m.stock != null).map((m) => {
                  const low = m.stock < m.reorder;
                  return (
                    <tr key={m.code}>
                      <td className="l" style={{ paddingLeft: 16 }}>{m.name}</td>
                      <td className={'num ' + (low ? 'down' : '')}>{FMT.int(m.stock)}</td>
                      <td className="num faint">{FMT.int(m.reorder)}</td>
                      <td style={{ paddingRight: 16 }}>
                        <StatusBadge status={low ? 'Low' : 'Adequate'} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <Panel title="Family planning client register" sub={`${sorted.length} clients`} bodyless>
        {sorted.length === 0 ? <Empty icon="family">No clients on this method</Empty> : (
          <div className="dt-wrap">
            <table className="dt">
              <thead>
                <tr>
                  <Th label="Client" sortKey="name" sort={sort} toggle={toggle} align="l" />
                  <Th label="Village" sortKey="village" sort={sort} toggle={toggle} align="l" />
                  <Th label="Age" sortKey="ageMonths" sort={sort} toggle={toggle} />
                  <Th label="Children" sortKey="children" sort={sort} toggle={toggle} />
                  <Th label="Method" sortKey="method" sort={sort} toggle={toggle} align="l" />
                  <Th label="Using since" sortKey="since" sort={sort} toggle={toggle} />
                  <Th label="Next supply" sortKey="nextSupply" sort={sort} toggle={toggle} />
                  <Th label="Phone" />
                  <Th label="Counselled" align="l" />
                </tr>
              </thead>
              <tbody>
                {sorted.map((c) => {
                  const due = c.nextSupply <= TODAY;
                  return (
                    <tr key={c.reg}
                      onClick={() => toast({ title: 'Resupply recorded', desc: `${c.name} · ${c.method}` })}>
                      <td className="l">
                        <div className="sym-cell">
                          <SymTag text={c.name} />
                          <div style={{ minWidth: 0 }}>
                            <div className="tk trunc">{c.name}</div>
                            <div className="ds mono">{c.reg}</div>
                          </div>
                        </div>
                      </td>
                      <td className="l dim">{c.village}</td>
                      <td className="num">{FMT.age(c.ageMonths)}</td>
                      <td className="num">{c.children}</td>
                      <td className="l">{c.method}</td>
                      <td className="num faint">{FMT.dateShort(c.since)}</td>
                      <td className={'num ' + (due ? 'down' : 'faint')}>
                        {FMT.relDays(FMT.daysFrom(c.nextSupply, TODAY))}
                      </td>
                      <td className="num" style={{ fontSize: 12 }}>{c.phone}</td>
                      <td className="l">
                        {c.counselled
                          ? <span className="badge green"><i className="badge-dot" />Yes</span>
                          : <span className="badge amber"><i className="badge-dot" />Pending</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div style={{ marginTop: 14 }}>
        <NoteStrip tone="info" icon="info">
          IUD, implant and permanent methods are not provided at the community clinic. Counsel the client, then
          refer to the Union Health &amp; Family Welfare Centre or the Upazila Health Complex.
        </NoteStrip>
      </div>

      {counsel && (
        <Modal
          title="Family planning counselling"
          icon="family" iconTone="info"
          onClose={() => setCounsel(false)}
          foot={
            <>
              <button className="btn btn-ghost btn-block" onClick={() => setCounsel(false)}>Cancel</button>
              <button className="btn btn-primary btn-block"
                onClick={() => {
                  setCounsel(false);
                  toast({ title: 'Counselling recorded', desc: 'Client added to the FP register' });
                }}>
                <Icon name="check" size={15} /> Save session
              </button>
            </>
          }
        >
          <div className="rf">
            <label>Method chosen after counselling</label>
            {FP_METHODS.slice(0, 4).map((m) => (
              <button key={m.code} className={'method-card' + (chosen === m.code ? ' on' : '')}
                onClick={() => setChosen(m.code)} type="button">
                <span className="method-logo" style={{ background: 'var(--accent)' }}>{m.code}</span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="method-name">{m.name}</div>
                  <div className="method-detail">
                    {m.stock != null ? `${FMT.int(m.stock)} ${m.unit} in stock` : 'Referral required'}
                  </div>
                </div>
                <span className="method-radio" />
              </button>
            ))}
          </div>

          <div className="rf" style={{ marginTop: 16 }}>
            <label>Topics covered</label>
            <PillRow multi value={topics} onChange={setTopics}
              options={['Birth spacing', 'Method side effects', 'Return to fertility', 'Post-partum FP', 'Partner involvement', 'STI prevention']} />
          </div>

          <div className="order-value-box">
            <div className="ov-row"><span className="k">Method</span>
              <span className="v">{FP_METHODS.find((m) => m.code === chosen)?.name}</span></div>
            <div className="ov-row"><span className="k">Topics covered</span><span className="v">{topics.length}</span></div>
            <div className="ov-row total"><span className="k">Counselled by</span>
              <span className="v">{STAFF[2].role}</span></div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Fact({ k, v, tone }) {
  return (
    <div>
      <div className="faint" style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 0.6 }}>{k}</div>
      <div className={'num ' + (tone || '')} style={{ fontSize: 18, fontWeight: 600 }}>{v}</div>
    </div>
  );
}
