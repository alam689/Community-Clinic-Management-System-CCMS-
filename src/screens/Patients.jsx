import React, { useMemo, useState } from 'react';
import FMT from '../data/fmt.js';
import { PATIENTS, CLINIC } from '../data/mock.js';
import {
  Drawer, Empty, Icon, KV, PageHead, Panel, Select, Seg, StatusBadge, SymTag,
  Th, Timeline, useSort,
} from '../components/ui.jsx';

const FLAG_LABEL = { U5: 'Under-5', ANC: 'Pregnant', EPI: 'EPI due', FP: 'Family planning', NCD: 'NCD follow-up' };
const FLAG_TONE = { U5: 'blue', ANC: 'amber', EPI: 'blue', FP: 'grey', NCD: 'red' };

export default function Patients({ nav, toast, search }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('All');
  const [village, setVillage] = useState('All villages');
  const [open, setOpen] = useState(null);

  const term = (search || q).trim().toLowerCase();

  const rows = useMemo(() => PATIENTS.filter((p) => {
    if (group !== 'All' && !p.flags.includes(group)) return false;
    if (village !== 'All villages' && p.village !== village) return false;
    if (!term) return true;
    return (
      p.name.toLowerCase().includes(term) ||
      p.reg.toLowerCase().includes(term) ||
      p.hid.includes(term) ||
      p.phone.includes(term) ||
      p.village.toLowerCase().includes(term)
    );
  }), [group, village, term]);

  const { sorted, sort, toggle } = useSort(rows, 'lastVisit', 'desc');

  return (
    <div className="page">
      <PageHead
        title="Patient registry"
        sub={`${FMT.int(PATIENTS.length)} registered residents · ${CLINIC.ward}, ${CLINIC.union}`}
      >
        <div className="search" style={{ width: 260 }}>
          <Icon name="search" size={15} />
          <input placeholder="Name, reg no, health ID, phone…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select value={village} onChange={setVillage}
          options={['All villages', ...CLINIC.catchmentVillages]} />
        <button className="btn btn-primary" onClick={() => nav('register')}>
          <Icon name="plus" size={15} /> New registration
        </button>
      </PageHead>

      <div className="row" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
        <Seg
          options={[
            { value: 'All', label: 'All' },
            { value: 'U5', label: 'Under-5' },
            { value: 'ANC', label: 'Pregnant' },
            { value: 'EPI', label: 'EPI' },
            { value: 'FP', label: 'Family planning' },
            { value: 'NCD', label: 'NCD' },
          ]}
          value={group} onChange={setGroup}
        />
        <span className="spacer" />
        <span className="faint" style={{ fontSize: 12 }}>
          Showing <b className="mono">{sorted.length}</b> of {PATIENTS.length}
        </span>
      </div>

      <Panel bodyless>
        {sorted.length === 0 ? <Empty icon="patients">No patient matches these filters</Empty> : (
          <div className="dt-wrap">
            <table className="dt">
              <thead>
                <tr>
                  <Th label="Patient" sortKey="name" sort={sort} toggle={toggle} align="l" />
                  <Th label="Reg no" sortKey="reg" sort={sort} toggle={toggle} align="l" />
                  <Th label="Village" sortKey="village" sort={sort} toggle={toggle} align="l" />
                  <Th label="Age" sortKey="ageMonths" sort={sort} toggle={toggle} />
                  <Th label="Sex" sortKey="sex" sort={sort} toggle={toggle} />
                  <Th label="Phone" sortKey="phone" sort={sort} toggle={toggle} />
                  <Th label="Visits" sortKey="visits" sort={sort} toggle={toggle} />
                  <Th label="Last visit" sortKey="lastVisit" sort={sort} toggle={toggle} />
                  <Th label="Programmes" align="l" />
                </tr>
              </thead>
              <tbody>
                {sorted.slice(0, 60).map((p) => (
                  <tr key={p.reg} onClick={() => setOpen(p)}>
                    <td className="l">
                      <div className="sym-cell">
                        <SymTag text={p.name} />
                        <div style={{ minWidth: 0 }}>
                          <div className="tk trunc">{p.name}</div>
                          <div className="ds mono">HID {p.hid}</div>
                        </div>
                      </div>
                    </td>
                    <td className="l mono" style={{ fontSize: 12 }}>{p.reg}</td>
                    <td className="l dim">{p.village}</td>
                    <td className="num">{FMT.age(p.ageMonths)}</td>
                    <td className="num">{p.sex}</td>
                    <td className="num" style={{ fontSize: 12 }}>{p.phone}</td>
                    <td className="num">{p.visits}</td>
                    <td className="num faint">{FMT.dateShort(p.lastVisit)}</td>
                    <td className="l">
                      <span style={{ display: 'inline-flex', gap: 4, flexWrap: 'wrap' }}>
                        {p.flags.length === 0 && <span className="faint">—</span>}
                        {p.flags.map((f) => (
                          <span key={f} className={'badge ' + FLAG_TONE[f]}>{FLAG_LABEL[f]}</span>
                        ))}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      {sorted.length > 60 && (
        <div className="faint" style={{ fontSize: 12, textAlign: 'center', marginTop: 12 }}>
          First 60 of {sorted.length} results shown — narrow the search to see more.
        </div>
      )}

      {open && (
        <Drawer
          title={open.name}
          sub={`${open.reg} · HID ${open.hid}`}
          onClose={() => setOpen(null)}
          foot={
            <>
              <button className="btn btn-primary btn-block" onClick={() => { setOpen(null); nav('opd'); }}>
                <Icon name="consult" size={15} /> Start consultation
              </button>
              <button className="btn" onClick={() => toast({ title: 'Card printed', desc: `${open.name} — patient card sent to printer` })}>
                <Icon name="print" size={15} />
              </button>
            </>
          }
        >
          <div className="row" style={{ marginBottom: 16 }}>
            <SymTag text={open.name} size={52} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 16, fontWeight: 600 }} className="trunc">{open.name}</div>
              <div className="faint" style={{ fontSize: 12 }}>
                {FMT.ageLong(open.ageMonths)} · {open.sex === 'M' ? 'Male' : 'Female'} · {open.village}
              </div>
              <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
                {open.flags.map((f) => <span key={f} className={'badge ' + FLAG_TONE[f]}>{FLAG_LABEL[f]}</span>)}
              </div>
            </div>
          </div>

          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="kv-grid">
              <KV k="Registration no" v={open.reg} />
              <KV k="Health ID" v={open.hid} />
              <KV k="Phone" v={open.phone} />
              <KV k="Blood group" v={open.blood || '—'} />
              <KV k="Village" v={open.village} />
              <KV k="Ward" v={open.ward} />
              <KV k="Registered" v={FMT.date(open.registered)} />
              <KV k="Total visits" v={open.visits} />
              {open.guardian && <KV k="Guardian" v={open.guardian} />}
              <KV k="Last visit" v={FMT.date(open.lastVisit)} />
            </div>
          </div>

          <div className="faint" style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase' }}>
            Recent service history
          </div>
          <Timeline rows={buildHistory(open)} />

          <div className="faint" style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase', marginTop: 4 }}>
            Eligible services
          </div>
          <div className="pill-row" style={{ marginTop: 10 }}>
            <span className="chip"><Icon name="consult" size={13} /> General OPD</span>
            {open.ageMonths < 60 && <span className="chip"><Icon name="child" size={13} /> Growth monitoring</span>}
            {open.ageMonths < 24 && <span className="chip"><Icon name="vaccine" size={13} /> Routine EPI</span>}
            {open.flags.includes('ANC') && <span className="chip"><Icon name="maternal" size={13} /> ANC package</span>}
            {open.sex === 'F' && open.ageMonths > 200 && <span className="chip"><Icon name="family" size={13} /> Family planning</span>}
            <span className="chip"><Icon name="medicine" size={13} /> Free essential medicines</span>
          </div>
        </Drawer>
      )}
    </div>
  );
}

// A patient's timeline is derived from their flags so the demo record stays
// internally consistent with the registry filters.
function buildHistory(p) {
  const rows = [
    { title: 'Outpatient consultation', sub: `${FMT.date(p.lastVisit)} · treated and dispensed`, state: 'done' },
  ];
  if (p.flags.includes('EPI')) rows.push({ title: 'Immunization — Penta-2 given', sub: 'EPI session, community clinic', state: 'done' });
  if (p.flags.includes('ANC')) rows.push({ title: 'ANC visit 2 completed', sub: 'BP, weight, Hb and IFA recorded', state: 'done' });
  if (p.flags.includes('U5')) rows.push({ title: 'Growth monitoring', sub: 'Weight-for-age plotted, status normal', state: 'done' });
  if (p.flags.includes('NCD')) rows.push({ title: 'Blood pressure follow-up', sub: 'Counselled, review in 1 month', state: 'active' });
  rows.push({ title: 'Registered at community clinic', sub: FMT.date(p.registered) });
  return rows;
}
