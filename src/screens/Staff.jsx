import React, { useState } from 'react';
import FMT from '../data/fmt.js';
import { STAFF, CLINIC } from '../data/mock.js';
import {
  Drawer, Icon, KV, NoteStrip, PageHead, Panel, StatCard, StatusBadge, SymTag,
} from '../components/ui.jsx';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
// Fri is the weekly holiday; CHCP works every other day, HA and FWA two days each.
const ROSTER = {
  CHCP: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Sat'],
  HA: ['Sun', 'Wed'],
  FWA: ['Mon', 'Thu'],
  'CG Chair': [],
};

export default function Staff({ nav, toast }) {
  const [open, setOpen] = useState(null);
  const onDuty = STAFF.filter((s) => s.status === 'On duty').length;

  return (
    <div className="page">
      <PageHead
        title="Clinic workforce"
        sub="Staffing, duty roster and community group under the Public–Private Partnership model"
      >
        <button className="btn btn-ghost" onClick={() => toast({ title: 'Roster exported', desc: 'Duty roster copied to the clinic notice board format' })}>
          <Icon name="download" size={15} /> Export roster
        </button>
      </PageHead>

      <div className="grid rsp-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        <StatCard label="Team members" value={STAFF.length} icon="staff" tone="accent"
          sub={<span className="dim">Government staff and community group</span>} />
        <StatCard label="On duty now" value={onDuty} icon="check" tone="up"
          sub={<span className="dim">Present at the clinic today</span>} />
        <StatCard label="Clinic open days" value="6 / week" icon="calendar" tone="accent"
          sub={<span className="dim">Friday is the weekly holiday</span>} />
        <StatCard label="Population per provider" value={FMT.big(Math.round(CLINIC.populationServed))} icon="patients"
          tone="warn" sub={<span className="dim">Served by one CHCP</span>} />
      </div>

      <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 380px', alignItems: 'start' }}>
        <div className="grid" style={{ gap: 14 }}>
          <Panel title="Workforce register" sub={CLINIC.name} bodyless>
            <div className="dt-wrap">
              <table className="dt">
                <thead>
                  <tr>
                    <th style={{ paddingLeft: 16 }}>Member</th>
                    <th className="l">Designation</th>
                    <th className="l">Availability</th>
                    <th>Joined</th>
                    <th>Contact</th>
                    <th className="l" style={{ paddingRight: 16 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {STAFF.map((s) => (
                    <tr key={s.id} onClick={() => setOpen(s)}>
                      <td className="l" style={{ paddingLeft: 16 }}>
                        <div className="sym-cell">
                          <SymTag text={s.name} size={34} />
                          <div style={{ minWidth: 0 }}>
                            <div className="tk trunc">{s.name}</div>
                            <div className="ds mono">{s.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="l">
                        <div>{s.roleLong}</div>
                        <div className="faint mono" style={{ fontSize: 11 }}>{s.role}</div>
                      </td>
                      <td className="l dim">{s.days}</td>
                      <td className="num faint">{FMT.date(s.joined)}</td>
                      <td className="num" style={{ fontSize: 12 }}>{s.phone}</td>
                      <td className="l" style={{ paddingRight: 16 }}><StatusBadge status={s.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel title="Weekly duty roster" sub="Who is at the clinic on which day" bodyless>
            <div className="dt-wrap">
              <table className="vx-grid">
                <thead>
                  <tr>
                    <th style={{ paddingLeft: 16, minWidth: 180 }}>Role</th>
                    {DAYS.map((d) => <th key={d}>{d}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {STAFF.map((s) => (
                    <tr key={s.id}>
                      <td style={{ paddingLeft: 16 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 500 }}>{s.roleLong}</div>
                        <div className="faint mono" style={{ fontSize: 11 }}>{s.name}</div>
                      </td>
                      {DAYS.map((d) => {
                        const on = ROSTER[s.role]?.includes(d);
                        const holiday = d === 'Fri';
                        return (
                          <td key={d}>
                            <span className={'vx-cell ' + (on ? 'done' : holiday ? 'late' : 'na')}
                              title={on ? 'On duty' : holiday ? 'Weekly holiday' : 'Not scheduled'}>
                              {on ? '✓' : holiday ? '—' : '·'}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="panel-body" style={{ borderTop: '1px solid var(--border-soft)' }}>
              <div className="legend">
                <span><span className="vx-cell done" style={{ width: 18, height: 18, fontSize: 9 }}>✓</span> On duty</span>
                <span><span className="vx-cell na" style={{ width: 18, height: 18, fontSize: 9 }}>·</span> Field / not scheduled</span>
                <span><span className="vx-cell late" style={{ width: 18, height: 18, fontSize: 9 }}>—</span> Weekly holiday</span>
              </div>
            </div>
          </Panel>
        </div>

        <div className="grid" style={{ gap: 14 }}>
          <Panel title="Community participation" sub="Public–Private Partnership governance">
            {[
              { t: 'Community Group (CG)', d: '13–17 members including the land donor, local government representative and community leaders. Meets monthly.' },
              { t: 'Community Support Groups (CSG)', d: 'Three groups mobilise households, encourage attendance and support outreach sessions.' },
              { t: 'Local government', d: 'Union Parishad representatives oversee clinic operations and local resource support.' },
              { t: 'Health workforce', d: 'CHCP, Health Assistant and Family Welfare Assistant deliver the service package.' },
            ].map((r) => (
              <div key={r.t} style={{ padding: '10px 0', borderBottom: '1px solid var(--border-soft)' }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{r.t}</div>
                <div className="dim" style={{ fontSize: 12, marginTop: 3, lineHeight: 1.5 }}>{r.d}</div>
              </div>
            ))}
            <div style={{ marginTop: 12 }}>
              <NoteStrip tone="info" icon="info">
                Community participation is what gives the clinic its ownership, transparency and accountability —
                it is a governance requirement, not an optional extra.
              </NoteStrip>
            </div>
          </Panel>
        </div>
      </div>

      {open && (
        <Drawer
          title={open.name}
          sub={`${open.roleLong} · ${open.id}`}
          onClose={() => setOpen(null)}
          foot={
            <button className="btn btn-primary btn-block"
              onClick={() => { setOpen(null); toast({ title: 'Contact copied', desc: `${open.name} · ${open.phone}` }); }}>
              <Icon name="phone" size={15} /> Copy contact
            </button>
          }
        >
          <div className="row" style={{ marginBottom: 16 }}>
            <SymTag text={open.name} size={52} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 16, fontWeight: 600 }} className="trunc">{open.name}</div>
              <div className="faint" style={{ fontSize: 12 }}>{open.roleLong}</div>
              <div style={{ marginTop: 6 }}><StatusBadge status={open.status} /></div>
            </div>
          </div>

          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="kv-grid">
              <KV k="Staff ID" v={open.id} />
              <KV k="Role code" v={open.role} />
              <KV k="Availability" v={open.days} />
              <KV k="Joined" v={FMT.date(open.joined)} />
              <KV k="Phone" v={open.phone} />
              <KV k="Facility" v={CLINIC.code} />
            </div>
          </div>

          <div className="faint" style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10 }}>
            Primary responsibilities
          </div>
          {open.duties.map((d) => (
            <div key={d} className="row" style={{ padding: '7px 0', borderBottom: '1px solid var(--border-soft)' }}>
              <Icon name="check" size={14} className="up" style={{ flex: 'none' }} />
              <span style={{ fontSize: 13 }}>{d}</span>
            </div>
          ))}
        </Drawer>
      )}
    </div>
  );
}
