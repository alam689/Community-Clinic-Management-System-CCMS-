import React, { useMemo, useState } from 'react';
import FMT from '../data/fmt.js';
import { MEDICINES, DISPENSE_LOG, TODAY, CLINIC, NATIONAL } from '../data/mock.js';
import {
  Empty, Icon, Modal, NoteStrip, PageHead, Panel, Seg, Select, StatCard,
  StatusBadge, Th, useSort,
} from '../components/ui.jsx';

function stockState(m) {
  if (m.onHand === 0) return 'Out of stock';
  if (m.onHand < m.reorder * 0.5) return 'Critical';
  if (m.onHand < m.reorder) return 'Low';
  return 'Adequate';
}
function monthsOfStock(m) {
  return m.monthlyUse ? m.onHand / m.monthlyUse : null;
}
function expiryDays(m) {
  return Math.round((new Date(m.expiry) - new Date(TODAY)) / 86400000);
}

export default function Medicines({ nav, toast }) {
  const [view, setView] = useState('Stock');
  const [group, setGroup] = useState('All groups');
  const [requisition, setRequisition] = useState(false);

  const groups = ['All groups', ...Array.from(new Set(MEDICINES.map((m) => m.group)))];

  const rows = useMemo(() => {
    const base = group === 'All groups' ? MEDICINES : MEDICINES.filter((m) => m.group === group);
    return base.map((m) => ({
      ...m,
      state: stockState(m),
      mos: monthsOfStock(m),
      expDays: expiryDays(m),
    }));
  }, [group]);

  const { sorted, sort, toggle } = useSort(rows, 'onHand', 'asc');

  const low = rows.filter((m) => m.state !== 'Adequate');
  const expiring = rows.filter((m) => m.expDays < 180);
  const totalUnits = MEDICINES.reduce((s, m) => s + m.onHand, 0);
  const maxOnHand = Math.max(...MEDICINES.map((m) => m.onHand));

  const requisitionLines = MEDICINES
    .filter((m) => m.onHand < m.reorder)
    .map((m) => ({ ...m, order: Math.max(m.reorder * 2 - m.onHand, m.monthlyUse) }));

  return (
    <div className="page">
      <PageHead
        title="Essential medicines store"
        sub={`${NATIONAL.essentialMedicines} categories distributed free of cost under the Government Essential Drug List`}
      >
        <Seg options={['Stock', 'Dispensing']} value={view} onChange={setView} />
        <Select value={group} onChange={setGroup} options={groups} />
        <button className="btn btn-primary" onClick={() => setRequisition(true)}>
          <Icon name="truck" size={15} /> Raise requisition
        </button>
      </PageHead>

      <div className="grid rsp-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        <StatCard label="Essential medicine lines" value={MEDICINES.length} icon="medicine" tone="accent"
          sub={<span className="dim">All free of cost to patients</span>} />
        <StatCard label="Below reorder level" value={low.length} icon="alert" tone={low.length ? 'down' : 'up'}
          sub={<span className="dim">{rows.filter((m) => m.state === 'Critical').length} critical</span>} />
        <StatCard label="Expiring within 6 months" value={expiring.length} icon="clock" tone="warn"
          sub={<span className="dim">Use first-expiry-first-out</span>} />
        <StatCard label="Total units held" value={FMT.big(totalUnits)} icon="store" tone="up"
          sub={<span className="dim">Across all batches</span>} />
      </div>

      {low.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <NoteStrip tone="risk" icon="alert">
            {low.map((m) => m.name.replace(/^(Tab\.|Cap\.|Syrup) /, '')).join(', ')} — below reorder level.
            Raise a requisition to the Upazila Health Complex store before the next dispensing day.
          </NoteStrip>
        </div>
      )}

      {view === 'Stock' ? (
        <Panel title="Stock ledger" sub={`${sorted.length} items · ${CLINIC.name}`} bodyless>
          <div className="dt-wrap">
            <table className="dt">
              <thead>
                <tr>
                  <Th label="Medicine" sortKey="name" sort={sort} toggle={toggle} align="l" />
                  <Th label="Group" sortKey="group" sort={sort} toggle={toggle} align="l" />
                  <Th label="On hand" sortKey="onHand" sort={sort} toggle={toggle} />
                  <Th label="Level" />
                  <Th label="Reorder" sortKey="reorder" sort={sort} toggle={toggle} />
                  <Th label="Monthly use" sortKey="monthlyUse" sort={sort} toggle={toggle} />
                  <Th label="Months left" sortKey="mos" sort={sort} toggle={toggle} />
                  <Th label="Batch" align="l" />
                  <Th label="Expiry" sortKey="expiry" sort={sort} toggle={toggle} />
                  <Th label="Status" align="l" />
                </tr>
              </thead>
              <tbody>
                {sorted.map((m) => {
                  const pct = (m.onHand / maxOnHand) * 100;
                  const tone = m.state === 'Adequate' ? 'var(--up)' : m.state === 'Low' ? 'var(--warn)' : 'var(--down)';
                  return (
                    <tr key={m.code} onClick={() => toast({ title: m.name, desc: `Batch ${m.batch} · ${FMT.int(m.onHand)} ${m.unit} in stock` })}>
                      <td className="l">
                        <div className="sym-cell">
                          <span className="sym-tag" style={{ width: 26, height: 26, fontSize: 8.5 }}>
                            {m.code.split('-')[1]}
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div className="tk trunc">{m.name}</div>
                            <div className="ds mono">{m.code} · per {m.unit}</div>
                          </div>
                        </div>
                      </td>
                      <td className="l dim">{m.group}</td>
                      <td className="num" style={{ fontWeight: 600 }}>{FMT.int(m.onHand)}</td>
                      <td>
                        <span className="stock-bar"><i style={{ width: Math.max(3, pct) + '%', background: tone }} /></span>
                      </td>
                      <td className="num faint">{FMT.int(m.reorder)}</td>
                      <td className="num faint">{FMT.int(m.monthlyUse)}</td>
                      <td className={'num ' + (m.mos < 1 ? 'down' : m.mos < 2 ? 'warnc' : 'up')}>{FMT.n(m.mos, 1)}</td>
                      <td className="l mono" style={{ fontSize: 12 }}>{m.batch}</td>
                      <td className={'num ' + (m.expDays < 90 ? 'down' : m.expDays < 180 ? 'warnc' : 'faint')}>
                        {FMT.dateShort(m.expiry)}
                      </td>
                      <td className="l"><StatusBadge status={m.state} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : (
        <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 340px', alignItems: 'start' }}>
          <Panel title="Dispensing log" sub="Most recent issues to patients" bodyless>
            {DISPENSE_LOG.length === 0 ? <Empty icon="medicine">Nothing dispensed yet today</Empty> : (
              <div className="dt-wrap">
                <table className="dt">
                  <thead>
                    <tr>
                      <th style={{ paddingLeft: 16 }}>Issue</th>
                      <th className="l">Patient</th>
                      <th className="l">Medicine</th>
                      <th>Quantity</th>
                      <th>Date</th>
                      <th style={{ paddingRight: 16 }}>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DISPENSE_LOG.map((d) => (
                      <tr key={d.id}>
                        <td className="l mono" style={{ paddingLeft: 16, fontSize: 12 }}>{d.id}</td>
                        <td className="l">
                          <div className="trunc">{d.patient}</div>
                          <div className="ds mono faint" style={{ fontSize: 11 }}>{d.reg}</div>
                        </td>
                        <td className="l trunc">{d.item}</td>
                        <td className="num">{d.qty} <span className="faint">{d.unit}</span></td>
                        <td className="num faint">{FMT.dateShort(d.date)}</td>
                        <td className="num faint" style={{ paddingRight: 16 }}>{d.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <div className="grid" style={{ gap: 14 }}>
            <Panel title="Consumption leaders" sub="By monthly usage">
              {[...MEDICINES].sort((a, b) => b.monthlyUse - a.monthlyUse).slice(0, 7).map((m) => {
                const max = Math.max(...MEDICINES.map((x) => x.monthlyUse));
                return (
                  <div className="depth-row" key={m.code}>
                    <span className="fillbar" style={{ width: (m.monthlyUse / max) * 100 + '%', background: 'var(--up-bar)' }} />
                    <span className="trunc">{m.name.replace(/^(Tab\.|Cap\.|Syrup) /, '')}</span>
                    <span>{FMT.int(m.monthlyUse)}</span>
                    <span className="faint">/mo</span>
                  </div>
                );
              })}
            </Panel>

            <NoteStrip tone="info" icon="info">
              Every dispensed item is deducted from stock at the point of consultation, so the ledger and the
              daily service report always reconcile.
            </NoteStrip>
          </div>
        </div>
      )}

      {requisition && (
        <Modal
          title="Monthly medicine requisition"
          icon="truck" iconTone="info" wide
          onClose={() => setRequisition(false)}
          foot={
            <>
              <button className="btn btn-ghost btn-block" onClick={() => setRequisition(false)}>Cancel</button>
              <button className="btn btn-primary btn-block"
                onClick={() => {
                  setRequisition(false);
                  toast({ title: 'Requisition submitted', desc: `${requisitionLines.length} items sent to ${CLINIC.referralChain[1].name}` });
                }}>
                <Icon name="send" size={15} /> Submit to Upazila store
              </button>
            </>
          }
        >
          <p className="dim" style={{ fontSize: 13, marginBottom: 14 }}>
            Quantities are calculated from the reorder level and the last three months of consumption. Review
            before submitting — the requisition is locked once it reaches the Upazila store.
          </p>

          {requisitionLines.length === 0 ? (
            <Empty icon="check">Every item is above its reorder level. No requisition needed.</Empty>
          ) : (
            <>
              <div className="dt-wrap">
                <table className="dt dense">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>On hand</th>
                      <th>Reorder</th>
                      <th>Requested</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requisitionLines.map((m) => (
                      <tr key={m.code}>
                        <td className="l trunc">{m.name}</td>
                        <td className="num down">{FMT.int(m.onHand)}</td>
                        <td className="num faint">{FMT.int(m.reorder)}</td>
                        <td className="num" style={{ fontWeight: 600 }}>{FMT.int(Math.round(m.order))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="order-value-box" style={{ marginTop: 14 }}>
                <div className="ov-row"><span className="k">Requisition period</span><span className="v">{FMT.month(TODAY)}</span></div>
                <div className="ov-row"><span className="k">Raised by</span><span className="v">Rezaul Karim (CHCP)</span></div>
                <div className="ov-row"><span className="k">Destination store</span><span className="v">Barishal Sadar UHC</span></div>
                <div className="ov-row total"><span className="k">Line items</span><span className="v">{requisitionLines.length}</span></div>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
