import React, { useMemo, useState } from 'react';
import FMT from '../data/fmt.js';
import { REFERRALS, CLINIC, TODAY, pendingReferrals } from '../data/mock.js';
import {
  Drawer, Empty, Icon, KV, NoteStrip, PageHead, Panel, Seg, StatCard, StatusBadge,
  SymTag, Th, Timeline, useSort,
} from '../components/ui.jsx';

const LEVEL_ICON = { Union: 'clinic', Upazila: 'store', District: 'shield', Tertiary: 'staff' };

export default function Referrals({ nav, toast }) {
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(null);

  const rows = useMemo(() => {
    if (filter === 'All') return REFERRALS;
    if (filter === 'Open') return REFERRALS.filter((r) => r.status === 'Pending' || r.status === 'In transit');
    return REFERRALS.filter((r) => r.status === filter);
  }, [filter]);

  const { sorted, sort, toggle } = useSort(rows, 'date', 'desc');

  const emergency = REFERRALS.filter((r) => r.urgency === 'Emergency').length;
  const completed = REFERRALS.filter((r) => r.status === 'Completed').length;
  const notAttended = REFERRALS.filter((r) => r.status === 'Not attended').length;
  const withFeedback = REFERRALS.filter((r) => r.feedback).length;

  return (
    <div className="page">
      <PageHead
        title="Referral management"
        sub="Onward referral to higher-level facilities, with outcome tracking"
      >
        <Seg options={['All', 'Open', 'Completed', 'Not attended']} value={filter} onChange={setFilter} />
        <button className="btn btn-primary" onClick={() => nav('opd')}>
          <Icon name="plus" size={15} /> New referral
        </button>
      </PageHead>

      <div className="grid rsp-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        <StatCard label="Referrals this month" value={REFERRALS.length} icon="referral" tone="accent"
          sub={<span className="dim">{emergency} classed as emergency</span>} />
        <StatCard label="Awaiting outcome" value={pendingReferrals.length} icon="clock" tone="warn"
          sub={<span className="dim">Pending or in transit</span>} />
        <StatCard label="Not attended" value={notAttended} icon="alert" tone="down"
          sub={<span className="dim">Household follow-up required</span>} />
        <StatCard label="Feedback received" value={FMT.rate((withFeedback / Math.max(1, completed)) * 100)}
          icon="check" tone="up" sub={<span className="dim">of completed referrals</span>} />
      </div>

      {/* referral chain */}
      <div className="grid rsp-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        {CLINIC.referralChain.map((f) => {
          const count = REFERRALS.filter((r) => r.name && r.to === f.name).length;
          return (
            <button key={f.name} className="path-card" onClick={() => toast({ title: f.name, desc: `${f.distanceKm} km · ${count} referral(s) this month` })}>
              <span className="path-ic" style={{ background: 'var(--accent-soft)', color: 'var(--accent-2)' }}>
                <Icon name={LEVEL_ICON[f.level]} size={22} />
              </span>
              <div style={{ minWidth: 0 }}>
                <div className="path-title" style={{ fontSize: 14 }}>
                  {f.level}
                  <span className="badge grey">{count}</span>
                </div>
                <div className="path-desc trunc">{f.name}</div>
                <div className="mono faint" style={{ fontSize: 11.5, marginTop: 4 }}>{FMT.n(f.distanceKm, 1)} km away</div>
              </div>
            </button>
          );
        })}
      </div>

      <Panel title="Referral register" sub={`${sorted.length} records`} bodyless>
        {sorted.length === 0 ? <Empty icon="referral">No referrals match this filter</Empty> : (
          <div className="dt-wrap">
            <table className="dt">
              <thead>
                <tr>
                  <Th label="Referral" sortKey="id" sort={sort} toggle={toggle} align="l" />
                  <Th label="Patient" sortKey="name" sort={sort} toggle={toggle} align="l" />
                  <Th label="Village" sortKey="village" sort={sort} toggle={toggle} align="l" />
                  <Th label="Age" sortKey="ageMonths" sort={sort} toggle={toggle} />
                  <Th label="Reason" align="l" />
                  <Th label="Referred to" sortKey="level" sort={sort} toggle={toggle} align="l" />
                  <Th label="Distance" sortKey="distanceKm" sort={sort} toggle={toggle} />
                  <Th label="Date" sortKey="date" sort={sort} toggle={toggle} />
                  <Th label="Urgency" align="l" />
                  <Th label="Status" align="l" />
                </tr>
              </thead>
              <tbody>
                {sorted.map((r) => (
                  <tr key={r.id} onClick={() => setOpen(r)}>
                    <td className="l mono" style={{ fontSize: 12 }}>{r.id}</td>
                    <td className="l">
                      <div className="sym-cell">
                        <SymTag text={r.name} />
                        <div style={{ minWidth: 0 }}>
                          <div className="tk trunc">{r.name}</div>
                          <div className="ds mono">{r.reg}</div>
                        </div>
                      </div>
                    </td>
                    <td className="l dim">{r.village}</td>
                    <td className="num">{FMT.age(r.ageMonths)}</td>
                    <td className="l trunc" style={{ maxWidth: 200 }}>{r.reason}</td>
                    <td className="l">
                      <span className="chip"><Icon name={LEVEL_ICON[r.level]} size={12} /> {r.level}</span>
                    </td>
                    <td className="num faint">{FMT.n(r.distanceKm, 1)} km</td>
                    <td className="num faint">{FMT.dateShort(r.date)}</td>
                    <td className="l"><StatusBadge status={r.urgency} dot={r.urgency !== 'Routine'} /></td>
                    <td className="l"><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div style={{ marginTop: 14 }}>
        <NoteStrip tone="warn" icon="alert">
          Referrals with no recorded outcome after 7 days are escalated to the Health Assistant for a household
          visit. Feedback from the receiving facility closes the loop and updates the patient record.
        </NoteStrip>
      </div>

      {open && (
        <Drawer
          title={open.name}
          sub={`${open.id} · ${open.reg}`}
          onClose={() => setOpen(null)}
          foot={
            <>
              <button className="btn btn-primary btn-block"
                onClick={() => { setOpen(null); toast({ title: 'Outcome recorded', desc: `${open.id} marked as completed` }); }}>
                <Icon name="check" size={15} /> Record outcome
              </button>
              <button className="btn"
                onClick={() => toast({ title: 'Referral slip printed', desc: open.id })}>
                <Icon name="print" size={15} />
              </button>
            </>
          }
        >
          {open.urgency === 'Emergency' && (
            <div style={{ marginBottom: 14 }}>
              <NoteStrip tone="risk" icon="alert">
                Emergency referral — arrange transport and send an escort. Notify the receiving facility by phone
                before the patient departs.
              </NoteStrip>
            </div>
          )}

          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="kv-grid">
              <KV k="Referral no" v={open.id} />
              <KV k="Date issued" v={FMT.date(open.date)} />
              <KV k="Patient" v={open.name} />
              <KV k="Age · sex" v={`${FMT.age(open.ageMonths)} · ${open.sex}`} />
              <KV k="Village" v={open.village} />
              <KV k="Urgency" v={open.urgency} />
              <KV k="Referred to" v={open.level} />
              <KV k="Distance" v={`${FMT.n(open.distanceKm, 1)} km`} />
            </div>
          </div>

          <div className="order-value-box">
            <div className="ov-row"><span className="k">Reason for referral</span></div>
            <div style={{ fontSize: 13.5, fontWeight: 500, marginTop: 4 }}>{open.reason}</div>
            <div className="ov-row total">
              <span className="k">Receiving facility</span>
              <span className="v" style={{ fontSize: 12.5 }}>{open.to}</span>
            </div>
          </div>

          <div className="faint" style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase' }}>
            Referral progress
          </div>
          <Timeline rows={[
            { title: 'Referral issued at community clinic', sub: `${FMT.date(open.date)} · slip printed`, state: 'done' },
            { title: 'Patient departed', sub: open.status === 'Pending' ? 'Not yet departed' : 'Escort arranged', state: open.status === 'Pending' ? 'active' : 'done' },
            { title: 'Arrived at receiving facility', sub: open.to, state: open.status === 'Completed' ? 'done' : open.status === 'In transit' ? 'active' : '' },
            { title: 'Outcome & feedback returned', sub: open.feedback ? 'Feedback slip received' : 'Awaiting feedback', state: open.feedback ? 'done' : '' },
            { title: 'Record closed in patient file', sub: open.status === 'Completed' && open.feedback ? 'Closed' : 'Open' },
          ]} />
        </Drawer>
      )}
    </div>
  );
}
