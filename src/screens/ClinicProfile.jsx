import React, { useState } from 'react';
import FMT from '../data/fmt.js';
import { CLINIC, NATIONAL, SERVICE_CATALOG, STAFF } from '../data/mock.js';
import {
  Icon, KV, NoteStrip, PageHead, Panel, Seg, StatCard,
} from '../components/ui.jsx';

const IMPORTANCE = [
  { icon: 'clinic', t: 'One-stop primary healthcare centre',
    d: 'Health, nutrition and family planning services are delivered from a single location, which is what makes care genuinely accessible to a rural population.' },
  { icon: 'pin', t: 'Ward-level healthcare infrastructure',
    d: 'The community clinic is the only permanent government health facility at ward level — the frontline service delivery point for primary healthcare.' },
  { icon: 'family', t: 'Community participation',
    d: 'PPP-based management brings in community groups, local government representatives, support groups and health workers, creating ownership, transparency and accountability.' },
  { icon: 'consult', t: 'First point of contact',
    d: 'It is the first contact between citizens and the government health system, enabling early diagnosis, treatment and timely referral.' },
  { icon: 'shield', t: 'Healthcare for the marginalised',
    d: 'Serves rural and low-income households, women, children, elderly people, persons with disabilities and other underserved groups — improving both access and equity.' },
  { icon: 'referral', t: 'Reducing pressure on higher-level hospitals',
    d: 'Managing common illness, prevention, immunization, maternal services and early referral frees Upazila, district and medical college hospitals for specialised and critical care.' },
];

export default function ClinicProfile({ nav }) {
  const [tab, setTab] = useState('Services');

  return (
    <div className="page">
      <PageHead
        title="Clinic profile & service catalogue"
        sub={`${CLINIC.name} · ${CLINIC.code} · operating under the ${NATIONAL.authority}`}
      >
        <Seg options={['Services', 'Facility', 'Why it matters']} value={tab} onChange={setTab} />
      </PageHead>

      <div className="grid rsp-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        <StatCard label="Community clinics nationally" value={FMT.int(NATIONAL.clinics)} icon="clinic" tone="accent"
          sub={<span className="dim">Operational across Bangladesh</span>} />
        <StatCard label="Population per clinic" value={NATIONAL.populationPerClinic} icon="patients" tone="accent"
          sub={<span className="dim">This clinic serves {FMT.int(CLINIC.populationServed)}</span>} />
        <StatCard label="Essential medicines" value={NATIONAL.essentialMedicines} icon="medicine" tone="up"
          sub={<span className="dim">Categories, distributed free of cost</span>} />
        <StatCard label="Management model" value="PPP" icon="family" tone="accent"
          sub={<span className="dim">Government and community together</span>} />
      </div>

      {tab === 'Services' && (
        <>
          <div style={{ marginBottom: 14 }}>
            <NoteStrip tone="info" icon="info">
              The community clinic is the lowest-tier permanent government healthcare facility, established to
              bring primary healthcare to the doorstep of rural and marginalised populations. Since{' '}
              {NATIONAL.since} they have operated under the {NATIONAL.authority}.
            </NoteStrip>
          </div>

          <div className="grid rsp-3" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            {SERVICE_CATALOG.map((s, i) => (
              <Panel key={s.title} title={`${String(i + 1).padStart(2, '0')} · ${s.title}`}>
                <div className="row" style={{ marginBottom: 12 }}>
                  <span className="path-ic" style={{ width: 38, height: 38, background: 'var(--accent-soft)', color: 'var(--accent-2)' }}>
                    <Icon name={s.icon} size={19} />
                  </span>
                  <span className="faint" style={{ fontSize: 11.5 }}>{s.items.length} standard components</span>
                </div>
                <ul style={{ listStyle: 'none', display: 'grid', gap: 7 }}>
                  {s.items.map((it) => (
                    <li key={it} className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
                      <Icon name="check" size={13} className="up" style={{ marginTop: 3, flex: 'none' }} />
                      <span className="dim" style={{ fontSize: 12.5 }}>{it}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
            ))}
          </div>
        </>
      )}

      {tab === 'Facility' && (
        <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start' }}>
          <div className="grid" style={{ gap: 14 }}>
            <Panel title="Facility record" bodyless>
              <div className="kv-grid">
                <KV k="Clinic name" v={<span style={{ fontFamily: 'var(--font)' }}>{CLINIC.name}</span>} />
                <KV k="Facility code" v={CLINIC.code} />
                <KV k="Ward" v={CLINIC.ward} />
                <KV k="Union" v={<span style={{ fontFamily: 'var(--font)' }}>{CLINIC.union}</span>} />
                <KV k="Upazila" v={<span style={{ fontFamily: 'var(--font)' }}>{CLINIC.upazila}</span>} />
                <KV k="District" v={<span style={{ fontFamily: 'var(--font)' }}>{CLINIC.district}</span>} />
                <KV k="Division" v={<span style={{ fontFamily: 'var(--font)' }}>{CLINIC.division}</span>} />
                <KV k="Established" v={FMT.date(CLINIC.established)} />
                <KV k="Population served" v={FMT.int(CLINIC.populationServed)} />
                <KV k="Households" v={FMT.int(CLINIC.households)} />
                <KV k="Villages covered" v={CLINIC.catchmentVillages.length} />
                <KV k="Under Trust since" v={FMT.date(CLINIC.operatingSince)} />
              </div>
            </Panel>

            <Panel title="Facility capability" bodyless>
              <div className="kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                <KV k="EPI vaccination centre" v={<span className="up">Yes</span>} />
                <KV k="Normal vaginal delivery" v={<span className="up">Yes</span>} />
                <KV k="Digital reporting" v={<span className="up">{NATIONAL.reporting}</span>} />
                <KV k="Vaccine refrigerator" v={CLINIC.facilities.vaccineFridge} />
                <KV k="Solar backup power" v={<span className="up">Installed</span>} />
                <KV k="Free essential medicines" v={`${NATIONAL.essentialMedicines} categories`} />
              </div>
            </Panel>
          </div>

          <div className="grid" style={{ gap: 14 }}>
            <Panel title="Catchment villages" bodyless>
              {CLINIC.catchmentVillages.map((v) => (
                <div key={v} className="sess-row">
                  <span className="stat-ic" style={{ background: 'var(--accent-soft)', color: 'var(--accent-2)' }}>
                    <Icon name="pin" size={14} />
                  </span>
                  <span style={{ fontSize: 13, flex: 1 }}>{v}</span>
                  <span className="faint mono" style={{ fontSize: 12 }}>{CLINIC.ward}</span>
                </div>
              ))}
            </Panel>

            <Panel title="Referral chain" sub="Where patients are sent for advanced treatment" bodyless>
              {CLINIC.referralChain.map((f) => (
                <div key={f.name} className="sess-row">
                  <span className="stat-ic" style={{ background: 'var(--panel-3)', color: 'var(--text-dim)' }}>
                    <Icon name="referral" size={14} />
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="trunc" style={{ fontSize: 13 }}>{f.name}</div>
                    <div className="faint" style={{ fontSize: 11 }}>{f.level} level</div>
                  </div>
                  <span className="num faint" style={{ fontSize: 12 }}>{FMT.n(f.distanceKm, 1)} km</span>
                </div>
              ))}
            </Panel>

            <Panel title="Staffing pattern" sub="Standard community clinic workforce" bodyless>
              {STAFF.slice(0, 3).map((s) => (
                <div key={s.id} className="sess-row">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{s.roleLong}</div>
                    <div className="faint" style={{ fontSize: 11.5 }}>{s.duties.slice(0, 3).join(' · ')}</div>
                  </div>
                  <span className="chip">{s.days}</span>
                </div>
              ))}
            </Panel>
          </div>
        </div>
      )}

      {tab === 'Why it matters' && (
        <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {IMPORTANCE.map((r, i) => (
            <Panel key={r.t}>
              <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
                <span className="path-ic" style={{ background: 'var(--accent-soft)', color: 'var(--accent-2)' }}>
                  <Icon name={r.icon} size={22} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div className="path-title" style={{ fontSize: 15 }}>
                    <span className="faint mono" style={{ fontSize: 12 }}>{String(i + 1).padStart(2, '0')}</span>
                    {r.t}
                  </div>
                  <div className="path-desc">{r.d}</div>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
